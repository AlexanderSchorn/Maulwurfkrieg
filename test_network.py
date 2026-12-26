"""Real HTTP clients against an isolated temporary server (does not touch your game)."""
import concurrent.futures, json, threading, unittest, urllib.error, urllib.request
from http.server import ThreadingHTTPServer
import server

class NetworkTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        server.game=server.Game();cls.http=ThreadingHTTPServer(('127.0.0.1',0),server.Handler)
        cls.base='http://127.0.0.1:'+str(cls.http.server_address[1]);cls.thread=threading.Thread(target=cls.http.serve_forever,daemon=True);cls.thread.start()
    @classmethod
    def tearDownClass(cls):cls.http.shutdown();cls.http.server_close();cls.thread.join()
    def request(self,path='/api/state',data=None):
        req=urllib.request.Request(self.base+path,data=json.dumps(data).encode() if data is not None else None,headers={'Content-Type':'application/json'})
        try:
            with urllib.request.urlopen(req,timeout=5) as r:return r.status,json.load(r)
        except urllib.error.HTTPError as e:return e.code,json.load(e)
    def test_clients_and_concurrent_spending(self):
        _,a=self.request('/api/action',dict(action='join',name='HTTP A'))
        _,b=self.request('/api/action',dict(action='join',name='HTTP B'))
        self.assertEqual(self.request('/api/action',dict(action='start',token=a['token']))[0],200)
        self.assertEqual(self.request()[1]['money'],0)
        # Eight simultaneous requests must not spend more than the same player's 50 marks.
        def invest(_):return self.request('/api/action',dict(action='invest',token=a['token'],amount=10))[0]
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:statuses=list(pool.map(invest,range(8)))
        self.assertEqual(statuses.count(200),5);self.assertEqual(statuses.count(400),3)
        left=self.request()[1];right=self.request()[1]
        self.assertEqual(left,right);self.assertEqual(left['money'],500);self.assertEqual(left['players'][0]['marks'],0)
        self.assertEqual(self.request('/api/action',dict(action='build',token=b['token'],kind='sound',x=8,y=4))[0],400)
        self.assertEqual(self.request('/api/action',dict(action='build',token=b['token'],kind='sound',x=8,y=12))[0],200)
        self.assertEqual(self.request()[1]['money'],465)
        self.assertEqual(self.request('/api/action',[])[0],400)
        server.game.bottles=19
        def refill(_):return self.request('/api/action',dict(action='buy_beer',token=a['token']))[0]
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:refills=list(pool.map(refill,range(8)))
        self.assertEqual(refills.count(200),1);self.assertEqual(self.request()[1]['bottles'],20);self.assertEqual(self.request()[1]['money'],315)
        for path in ['/','/app.js','/audio.js','/world3d.js','/style.css','/vendor/three.module.min.js','/vendor/three.core.min.js']:
            with urllib.request.urlopen(self.base+path) as r:self.assertEqual(r.status,200);self.assertGreater(len(r.read()),100)
if __name__=='__main__':unittest.main(verbosity=2)
