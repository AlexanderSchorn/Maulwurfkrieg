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

    def moving_mole(self, x, target, layer='underground'):
        self.g.wave=3;self.g.phase='wave';self.g.queue=[]
        self.g.spawn(dict(x=x,y=8.5,kind='scout',approach=[9,8]))
        e=self.g.enemies[-1];e.update(layer=layer,switch_at=1000,path=[target],revision=self.g.path_revision,replan_at=1000)
        return e
    def test_map_replanning_keeps_forward_waypoint_on_both_halves_of_tile(self):
        for x in (4.7,5.2):
            with self.subTest(x=x):
                self.g.enemies=[];e=self.moving_mole(x,(5,8));self.g.path_revision+=1
                self.g.tick(.02)
                self.assertGreater(e['x'],x)
                self.assertEqual(e['path'][0],(5,8))
    def test_periodic_replanning_does_not_turn_near_center(self):
        e=self.moving_mole(4.55,(5,8));e['replan_at']=0
        self.g.tick(.02)
        self.assertGreater(e['x'],4.55)
    def test_arrival_snaps_and_consumes_waypoint(self):
        e=self.moving_mole(5.48,(5,8));e['path'].append((6,8))
        self.g.tick(.1)
        self.assertEqual((e['x'],e['y']),(5.5,8.5))
        self.assertEqual(e['path'],[(6,8)])
        self.g.tick(.02);self.assertGreater(e['x'],5.5)

    def test_detour_is_completed_before_planning_next_leg(self):
        e=self.moving_mole(5.4,(5,8));e['waypoint']=[5,8]
        self.g.tick(.02)
        self.assertGreater(e['x'],5.4)
        self.assertEqual(e['waypoint'],[5,8])
