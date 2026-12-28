import random, unittest
from server import Game, APPROACHES

class TacticsTests(unittest.TestCase):
    def setUp(self):
        random.seed(23);self.g=Game();self.a=self.g.command(dict(action='join',name='A'));self.g.command(dict(action='join',name='B'));self.g.command(dict(action='start',token=self.a['token']))
    def test_diagonal_surface_and_tunnel_routes(self):
        surface=self.g.route((0,0),underground=False)
        self.assertTrue(any(abs(a[0]-b[0])==abs(a[1]-b[1])==1 for a,b in zip(surface,surface[1:])))
        tunnel=self.g.route((11,5),destination=(12,6));self.assertEqual(tunnel,[(11,5),(12,6)])
    def test_diagonal_does_not_cut_a_sealed_corner(self):
        self.g.collapsed=[dict(x=12,y=5,until=100)]
        path=self.g.route((11,5),destination=(12,6));self.assertGreater(len(path),2)
        for a,b in zip(path,path[1:]):
            if a[0]!=b[0] and a[1]!=b[1]:self.assertNotIn((12,5),((a[0],b[1]),(b[0],a[1])))
    def test_spawn_diversity_and_warning_are_preserved(self):
        self.g.begin_wave();self.assertEqual(len({q['side'] for q in self.g.queue}),4)
        self.assertEqual(len({(q['x'],q['y']) for q in self.g.queue}),4)
        self.assertEqual(self.g.queue[0]['at'],self.g.clock+6);self.assertTrue(self.g.public()['warnings'])
    def test_late_wave_tactics_vary_and_have_structured_roles(self):
        patterns={}
        for _ in range(40):
            old=self.g.attack_plan.get('id');self.g.wave=4;self.g.phase='break';self.g.begin_wave();plan=self.g.attack_plan['id'];self.assertNotEqual(plan,old);patterns[plan]=[dict(q) for q in self.g.queue]
            self.assertTrue(all(q['at']>=self.g.clock+6 for q in self.g.queue));self.assertEqual(len(self.g.queue),12)
            self.assertGreaterEqual(len({(q['x'],q['y']) for q in self.g.queue}),7)
        self.assertEqual(set(patterns),{'pincer','feint','breach','encircle'})
        self.assertEqual(len({q['side'] for q in patterns['encircle']}),4)
        feint=patterns['feint'];bait=[q for q in feint if q['role']=='decoy'];main=[q for q in feint if q['role']!='decoy'];self.assertLess(max(q['at'] for q in bait),min(q['at'] for q in main))
        breach=patterns['breach'];self.assertTrue(any(q['role']=='breacher' and q['kind']=='specialist' for q in breach))
        self.assertGreater(len({tuple(q['approach']) for q in patterns['pincer']}),1)
    def test_different_seeds_produce_different_valid_paths(self):
        self.g.wave=4;paths={tuple(self.g.route((0,8),salt=i,destination=(15,8),role='flanker')) for i in range(20)}
        self.assertGreater(len(paths),3)
        for path in paths:self.assertTrue(all(p in self.g.network for p in path));self.assertIn(path[-1],APPROACHES)
    def test_waypoints_and_roles_survive_spawn(self):
        self.g.wave=4;self.g.begin_wave();q=self.g.queue[0];self.g.spawn(q);e=self.g.enemies[-1]
        for key in ('role','squad','approach','waypoint','route_seed'):self.assertEqual(e[key],q[key])
