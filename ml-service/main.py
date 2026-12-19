import io
import math
import re
from collections import Counter
from typing import Annotated

from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel, Field
from pypdf import PdfReader

app = FastAPI()
Skills = Annotated[list[str], Field(max_length=100)]
aliases = {"js": "javascript", "ts": "typescript", "react.js": "react",
           "reactjs": "react", "nodejs": "node.js", "postgres": "postgresql",
           "ml": "machine learning", "k8s": "kubernetes"}
catalog = "JavaScript|TypeScript|React|Node.js|Express|MongoDB|SQL|Python|Java|C++|C#|Git|CSS|HTML|Tailwind CSS|Docker|AWS|Linux|Excel|Power BI|Tableau|Pandas|Machine Learning|FastAPI|PostgreSQL|Kubernetes|Figma|Communication|Statistics|TensorFlow|PyTorch|REST".split("|")


def normalize(value):
    key = " ".join(value.casefold().split())
    return aliases.get(key, key)


def extract(text):
    terms = {normalize(skill): skill for skill in catalog}
    found = set()
    for key in list(terms) + list(aliases):
        if re.search(r"(?<![\w+#])" + re.escape(key) + r"(?![\w+#])", text, re.I):
            found.add(terms[normalize(key)])
    return sorted(found)


class Job(BaseModel):
    id: str
    skills: Skills


class Query(BaseModel):
    skills: Skills
    jobs: list[Job] = Field(max_length=500)


def rank(query):
    known = {normalize(s) for s in query.skills} - {""}
    requirements = [{normalize(s): s.strip() for s in job.skills if s.strip()}
                    for job in query.jobs]
    frequency = Counter(s for group in requirements for s in group)
    # Binary term frequency. Squared IDF weights give the cosine dot product.
    weights = {s: (1 + math.log((1 + len(requirements)) / (1 + frequency[s]))) ** 2
               for s in known.union(frequency)}

    def mass(group):
        return sum(weights[s] for s in group)

    results = []
    for job, group in zip(query.jobs, requirements):
        common = known.intersection(group)
        denominator = math.sqrt(mass(known) * mass(group))
        results.append(dict(id=job.id,
                            matched=[group[s] for s in group if s in known],
                            missing=[group[s] for s in group if s not in known],
                            score=round(100 * len(common) / len(group)) if group else 0,
                            similarity=round(mass(common) / denominator, 5) if denominator else 0))
    return sorted(results, key=lambda r: (-r["score"], -r["similarity"]))


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/match")
def match(query: Query):
    return rank(query)


@app.post("/extract")
async def resume(request: Request):
    data = bytearray()
    async for chunk in request.stream():
        data.extend(chunk)
        if len(data) > 1_000_000:
            raise HTTPException(413)
    try:
        if request.headers.get("content-type") == "application/pdf":
            if not data.startswith(b"%PDF-"):
                raise ValueError
            reader = PdfReader(io.BytesIO(data))
            if reader.is_encrypted or len(reader.pages) > 5:
                raise ValueError
            text = " ".join(page.extract_text() for page in reader.pages)
        else:
            text = data.decode("utf-8")
    except Exception:
        raise HTTPException(422, "Use UTF-8 text or a readable PDF up to five pages.")
    return {"skills": extract(text[:100_000])}
