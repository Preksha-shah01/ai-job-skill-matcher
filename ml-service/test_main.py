import unittest
from fastapi.testclient import TestClient
from main import app, extract, Query, rank


class Matcher(unittest.TestCase):
    def test_overlap(self):
        result = rank(Query(skills=['Python', 'SQL', 'JS', 'Git'], jobs=[
            dict(id='empty', skills=[]),
            dict(id='partial', skills=['python', 'SQL', 'Docker', 'Git', 'git']),
            dict(id='full', skills=[' JavaScript '])]))
        self.assertEqual([r['score'] for r in result], [100, 75, 0])
        self.assertEqual(result[1]['missing'], ['Docker'])

    def test_tie(self):
        rows = rank(Query(skills=['React', 'Git'], jobs=[
            dict(id='a', skills=['Git']), dict(id='b', skills=['Git', 'React'])]))
        self.assertEqual(rows[0]['id'], 'b')
        self.assertEqual(rows[0]['similarity'], 1)

    def test_extract(self):
        self.assertEqual(extract('JavaScript, C++, NodeJS, SQLAlchemy'), ['C++', 'JavaScript', 'Node.js'])
        client = TestClient(app)
        self.assertEqual(client.post('/extract', content=b'Python').json()['skills'], ['Python'])
        self.assertEqual(client.post('/extract', content=b'bad', headers={'Content-Type':'application/pdf'}).status_code, 422)
        self.assertEqual(client.post('/extract', content=b'x'*1000001).status_code, 413)
