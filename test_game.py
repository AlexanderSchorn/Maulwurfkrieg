"""Regression tests for authoritative game rules; no running server required."""
import math, random, unittest
from unittest.mock import patch
from server import Game, CATALOG, biome_at, on_terrace, APPROACHES

class GameTests(unittest.TestCase):
    def setUp(self):
        random.seed(17);self.g=Game();self.a=self.g.command(dict(action='join',name='Anna'));self.b=self.g.command(dict(action='join',name='Ben'))
    def act(self,p,action,**kw):return self.g.command(dict(token=p['token'],action=action,**kw))
    def start(self):self.act(self.a,'start')
    def funded(self):
        self.start();self.act(self.a,'invest',amount=30);self.act(self.b,'invest',amount=30)
    def running(self):self.g.phase='wave';self.g.queue=[dict(at=999,x=.5,y=2.5,side='West',kind='column')]
    def enemy(self,**kwargs):
        self.g.spawn(dict(x=4.5,y=5.5,kind='column',variant=None));e=self.g.enemies[-1];e['switch_at']=999;e.update(kwargs);return e
    def test_zero_budget_shared_investment(self):
        self.start();self.assertEqual(self.g.money,0);self.act(self.a,'invest',amount=5)
        self.act(self.b,'build',kind='sound',x=8,y=12);self.assertEqual(self.g.money,15);self.assertEqual(self.g.players[0]['marks'],45)
    def test_invalid_investment_and_factor_rights(self):
        with self.assertRaises(ValueError):self.act(self.b,'factor',factor=15)
        self.act(self.a,'factor',factor=15);self.start();self.act(self.a,'invest',amount=2);self.assertEqual(self.g.money,30)
        for amount in [-1,0,51,1.5,True,'2']:
            with self.assertRaises(ValueError):self.act(self.a,'invest',amount=amount)
        with self.assertRaises(ValueError):self.act(self.a,'factor',factor=20)
    def test_player_limits_roles_host_and_tokens(self):
        with self.assertRaises(ValueError):self.act(self.b,'start')
        for i in range(6):self.g.command(dict(action='join',name=str(i)))
        with self.assertRaises(ValueError):self.g.command(dict(action='join'))
        self.assertEqual(len(self.g.players),8);self.assertEqual(self.g.players[0]['role'],'Herr Freyse');self.assertEqual(self.g.players[1]['role'],'Frau Freyse');self.assertNotIn('token',self.g.public()['players'][0])
    def test_build_ownership_and_crate_exclusion(self):
        self.funded()
        with self.assertRaises(ValueError):self.act(self.b,'build',kind='gnome',x=4,y=5)
        with self.assertRaises(ValueError):self.act(self.a,'build',kind='sound',x=12,y=7)
        with self.assertRaises(ValueError):self.act(self.a,'build',kind='sound',x=3.4,y=4)
        self.act(self.a,'build',kind='gnome',x=4,y=5);self.assertEqual(self.g.money,555)
    def test_geotextile_requires_tunnel_and_finishes_after_four_seconds(self):
        self.funded()
        with self.assertRaises(ValueError):self.act(self.a,'build',kind='wall',x=3,y=3)
        self.act(self.a,'build',kind='wall',x=4,y=5);self.assertNotIn((4,5),self.g.blocked());self.running();self.g.tick(4);self.assertIn((4,5),self.g.blocked())
    def test_routes_follow_network_and_avoid_sealed_node(self):
        self.funded();start=(0,5);before=self.g.route(start);self.assertTrue(before)
        node=before[2];lane=min(1,int(node[1]*2/16));self.act([self.a,self.b][lane],'build',kind='wall',x=node[0],y=node[1]);self.running();self.g.tick(4)
        after=self.g.route(start);self.assertTrue(after);self.assertNotIn(node,after)
        self.assertTrue(all(p in self.g.network for p in after));self.assertTrue(all(max(abs(a[0]-b[0]),abs(a[1]-b[1]))==1 for a,b in zip(after,after[1:])))
    def test_collapse_expires_and_changes_route(self):
        self.funded();self.act(self.a,'collapse',x=4,y=5);self.assertIn((4,5),self.g.blocked());self.assertEqual(self.g.money,570)
        revision=self.g.path_revision;self.running();self.g.tick(21);self.assertNotIn((4,5),self.g.blocked());self.assertGreater(self.g.path_revision,revision)
        with self.assertRaises(ValueError):self.act(self.a,'collapse',x=3,y=3)
    def test_four_spawn_edges_and_warning_delay(self):
        self.start();self.act(self.a,'next');sides=set()
        for _ in range(10):
            sides.update(q['side'] for q in self.g.queue)
            for q in self.g.queue:self.assertIn((int(q['x']),int(q['y'])),self.g.network)
            self.g.phase='break';self.g.wave=0;self.g.begin_wave()
        self.assertEqual(sides,{'Nord','Süd','Ost','West'});self.assertTrue(self.g.public()['warnings'])
        self.assertTrue(all(q['at']>=self.g.clock+5 for q in self.g.queue))
    def test_underground_start_then_emergence_and_biome_damage(self):
        self.start();self.running();e=self.enemy(x=17.5,y=3.5,switch_at=0);self.assertEqual(e['layer'],'underground')
        self.g.tick(.05);self.assertEqual(e['layer'],'surface');self.assertEqual(self.g.health,97);self.assertEqual(self.g.hills[0]['biome'],'Rosengarten')
    def test_hills_maximum_two_per_mole_and_repair_exact_damage(self):
        self.funded();e=self.enemy(x=5.5,y=3.5)
        for _ in range(4):self.g.emerge(e)
        self.assertEqual(len(self.g.hills),1);self.assertEqual(self.g.health,98)
        e['x']=6.5;self.g.emerge(e);self.assertEqual(len(self.g.hills),2);self.assertEqual(self.g.health,96)
        self.act(self.a,'repair',x=5,y=3);self.assertEqual(self.g.health,98);self.assertEqual(len(self.g.hills),1);self.assertEqual(self.g.players[0]['repaired'],1)
        with self.assertRaises(ValueError):self.act(self.b,'repair',x=5,y=3)
    def test_biome_speed_and_damage_weights(self):
        self.assertEqual(biome_at(17,3)['damage'],3);self.assertLess(biome_at(5,3)['speed'],biome_at(11,1)['speed']);self.assertEqual(biome_at(11,1)['damage'],1)
    def test_theft_tracks_next_wave_and_missing_bottle(self):
        self.start();self.running();self.enemy(x=12.5,y=8.5,layer='surface');self.g.tick(.05)
        self.assertEqual(self.g.bottles,19);self.assertEqual(self.g.pending,1);self.assertEqual(self.g.health,98)
        self.g.phase='break';self.g.begin_wave();self.assertEqual(sum(q['kind']=='party' for q in self.g.queue),1);self.assertEqual(self.g.pending,0);self.assertTrue(self.g.specials)
    def test_special_variant_changes_between_waves(self):
        self.start();self.g.pending=2;self.g.begin_wave();first=self.g.specials[0]['id'];self.g.phase='break';self.g.pending=3;self.g.begin_wave()
        self.assertNotEqual(first,self.g.specials[0]['id']);self.assertEqual(sum(q['kind']=='party' for q in self.g.queue),3)
    def test_bell_unlock_and_disables_special_ability(self):
        self.funded()
        with self.assertRaises(ValueError):self.act(self.a,'build',kind='bell',x=4,y=5)
        self.g.pending=1;self.g.begin_wave();self.act(self.a,'build',kind='bell',x=4,y=5);e=self.enemy(kind='party',variant='sprinter',hp=200)
        with patch('server.random.random',return_value=0):self.g.tick(.05)
        self.assertTrue(e['sober']);self.assertGreater(e['stun'],self.g.clock)
    def test_layer_specific_weapons(self):
        self.funded();self.act(self.a,'build',kind='sound',x=4,y=5);self.running();e=self.enemy(layer='surface',hp=200);self.g.tick(.05);self.assertEqual(e['hp'],200)
        e['layer']='underground'
        with patch('server.random.random',return_value=0):self.g.tick(.05)
        self.assertLess(e['hp'],200)
        self.g.towers=[];self.act(self.a,'build',kind='gnome',x=4,y=5);e['hp']=200;e['layer']='underground';self.g.tick(.05);self.assertEqual(e['hp'],200)
        e['layer']='surface'
        with patch('server.random.random',return_value=0):self.g.tick(.05)
        self.assertLess(e['hp'],200)
    def test_sprinkler_aoe_net_hold_and_foam_forced_emergence(self):
        self.funded();self.act(self.a,'build',kind='sprinkler',x=4,y=5);self.running();a=self.enemy(layer='surface');b=self.enemy(layer='surface');self.g.tick(.05)
        self.assertGreater(a['slow'],self.g.clock);self.assertGreater(b['slow'],self.g.clock)
        self.g.towers=[];self.act(self.a,'build',kind='net',x=4,y=5)
        with patch('server.random.random',return_value=0):self.g.tick(.05)
        self.assertTrue(any(e['stun']>self.g.clock for e in (a,b)))
        self.g.towers=[];self.act(self.a,'build',kind='foam',x=4,y=5);a['layer']='underground';b['layer']='underground';self.g.tick(.05)
        self.assertEqual(a['layer'],'surface');self.assertEqual(b['layer'],'surface')
    def test_upgrade_branch_explicit_choice_cost_and_outcome(self):
        self.funded();self.act(self.a,'build',kind='sound',x=4,y=5);t=self.g.towers[0]
        with self.assertRaises(ValueError):self.act(self.a,'upgrade',id=t['id'])
        with self.assertRaises(ValueError):self.act(self.b,'upgrade',id=t['id'],choice='power')
        self.act(self.a,'upgrade',id=t['id'],choice='reach');self.assertAlmostEqual(t['range'],4.2);self.assertEqual(t['damage'],13);self.assertEqual(self.g.money,535)
        self.act(self.a,'upgrade',id=t['id'],choice='power');self.assertEqual(t['damage'],22);self.assertEqual(t['options'],[])
    def test_repair_does_not_restore_stolen_bottles(self):
        self.funded();self.running();self.enemy(x=12.5,y=8.5,layer='surface');self.g.tick(.05);h=self.g.hills[0]
        self.act(self.b,'repair',x=int(h['x']),y=int(h['y']));self.assertEqual(self.g.bottles,19);self.assertEqual(self.g.health,100)
    def test_two_independent_losses(self):
        self.start();self.running();self.g.bottles=1;self.enemy(x=12.5,y=8.5,layer='surface');self.g.tick(.05);self.assertEqual(self.g.phase,'lost');self.assertGreater(self.g.health,0)
        self.g.reset();self.start();self.running();self.g.health=1;self.enemy(switch_at=0);self.g.tick(.05);self.assertEqual(self.g.phase,'lost');self.assertEqual(self.g.bottles,20)
    def test_fifth_wave_returners_have_one_finale_without_infinite_chain(self):
        self.start();self.g.phase='wave';self.g.wave=5;self.g.pending=2;self.g.tick(.05);self.assertEqual(self.g.phase,'break')
        self.g.begin_wave();self.assertTrue(self.g.finale);self.assertEqual(len(self.g.queue),2);self.assertTrue(all(q['kind']=='party' for q in self.g.queue))
        self.g.queue=[];self.enemy(kind='party',x=12.5,y=8.5,layer='surface');self.g.tick(.05);self.assertEqual(self.g.pending,0);self.assertEqual(self.g.phase,'won')
    def test_five_main_waves_and_victory(self):
        self.start()
        for wave in range(5):
            self.g.begin_wave()
            for _ in range(3000):
                for e in self.g.enemies:e['hp']=0
                self.g.tick(.05)
                if self.g.phase!='wave':break
            self.assertEqual(self.g.wave,wave+1)
        self.assertEqual(self.g.phase,'won');self.assertEqual(self.g.bottles,20)
    def test_expiry_help_reset_and_events(self):
        self.funded();self.act(self.a,'build',kind='hair',x=4,y=5);self.running();e=self.enemy(x=1.5,y=6.5,lane=1);self.act(self.a,'help',lane=1)
        self.assertEqual(e['stun'],3)
        with self.assertRaises(ValueError):self.act(self.a,'help',lane=1)
        self.g.phase='break';self.g.tick(41);self.assertEqual(len(self.g.towers),1);self.running();self.g.tick(41);self.assertEqual(self.g.towers,[])
        self.assertTrue(self.g.events);self.act(self.a,'reset');self.assertEqual(self.g.hills,[]);self.assertEqual(self.g.bottles,20);self.assertEqual(self.g.players[0]['marks'],50)

    def test_fifty_marks_can_be_invested_but_not_fifty_one(self):
        self.start();self.assertEqual(self.g.players[0]['marks'],50)
        with self.assertRaises(ValueError):self.act(self.a,'invest',amount=51)
        self.act(self.a,'invest',amount=50);self.assertEqual(self.g.money,500);self.assertEqual(self.g.players[0]['marks'],0)
    def test_common_lawn_allows_cross_player_build_upgrade_and_repair(self):
        self.funded();self.act(self.a,'build',kind='sound',x=1,y=8);t=self.g.towers[0]
        self.act(self.b,'upgrade',id=t['id'],choice='power');self.assertEqual(t['damage'],22)
        self.assertTrue(self.g.make_hill(2.5,8.5,1,'Rasen'));self.act(self.b,'repair',x=2,y=8);self.assertEqual(self.g.health,100)
        self.act(self.b,'build',kind='gnome',x=2,y=8)
    def test_assignments_host_lobby_only_and_free_lawn(self):
        self.assertEqual(self.g.assignments['flower'],self.b['id'])
        with self.assertRaises(ValueError):self.act(self.b,'assign',biome='flower',owner=self.a['id'])
        self.act(self.a,'assign',biome='flower',owner=self.a['id']);self.funded()
        with self.assertRaises(ValueError):self.act(self.b,'build',kind='gnome',x=4,y=12)
        self.act(self.a,'build',kind='gnome',x=4,y=12)
        self.act(self.b,'build',kind='sound',x=1,y=8)
        with self.assertRaises(ValueError):self.act(self.a,'assign',biome='flower',owner=self.b['id'])
    def test_build_on_hill_is_rejected_without_charge_and_repair_unlocks(self):
        self.funded();self.g.make_hill(1.5,8.5,1,'Rasen');money=self.g.money
        with self.assertRaises(ValueError):self.act(self.a,'build',kind='sound',x=1,y=8)
        self.assertEqual(self.g.money,money);self.act(self.b,'repair',x=1,y=8);self.act(self.a,'build',kind='sound',x=1,y=8)
    def test_hill_cannot_overlap_tower_other_hill_or_terrace(self):
        self.funded();self.act(self.a,'build',kind='sound',x=1,y=8)
        self.assertFalse(self.g.make_hill(1.6,8.6,3,'Rosen'));self.assertEqual(self.g.health,100)
        self.assertTrue(self.g.make_hill(2.1,8.1,2,'Beet'));self.assertFalse(self.g.make_hill(2.8,8.9,3,'Rosen'));self.assertEqual(self.g.health,98)
        self.assertFalse(self.g.make_hill(12.5,8.5,3,'Terrasse'));self.assertEqual(len(self.g.hills),1)
    def test_roll_five_tiles_costs_per_tile_and_rejects_six_or_diagonal(self):
        self.funded();result=self.act(self.a,'build',kind='wall',x=0,y=8,ex=4,ey=8)
        self.assertEqual(result['built'],5);self.assertEqual(self.g.money,475);self.assertEqual(len(self.g.towers),5)
        for ex,ey in [(5,11),(2,12)]:
            with self.assertRaises(ValueError):self.act(self.a,'build',kind='wall',x=0,y=11,ex=ex,ey=ey)
        self.assertEqual(len(self.g.towers),5)
    def test_roll_placement_is_atomic_on_hill_or_foreign_bed(self):
        self.funded();self.g.make_hill(3.5,8.5,1,'Rasen');money=self.g.money
        with self.assertRaises(ValueError):self.act(self.a,'build',kind='wall',x=0,y=8,ex=4,ey=8)
        self.assertEqual(self.g.towers,[]);self.assertEqual(self.g.money,money)
        with self.assertRaises(ValueError):self.act(self.b,'build',kind='wall',x=0,y=5,ex=4,ey=5)
        self.assertEqual(self.g.towers,[]);self.assertEqual(self.g.money,money)
    def test_planning_pauses_hair_lifetime_construction_and_help(self):
        self.funded();self.act(self.a,'build',kind='hair',x=1,y=8);self.act(self.a,'build',kind='wall',x=4,y=5);self.act(self.a,'help',lane=1)
        self.g.tick(1000);self.assertEqual(self.g.clock,0);self.assertEqual(len(self.g.towers),2);self.assertEqual(self.g.players[0]['help_at'],25)
        self.running();self.g.tick(4);self.assertIn((4,5),self.g.blocked());self.g.phase='break';self.g.tick(1000);self.assertEqual(self.g.clock,4);self.assertEqual(len(self.g.towers),2)
        self.running();self.g.tick(37);self.assertEqual([t['kind'] for t in self.g.towers],['wall'])
    def test_underground_route_ends_outside_terrace_and_theft_needs_surface(self):
        self.start();self.running();path=self.g.route((0,8));self.assertIn(path[-1],APPROACHES)
        self.assertTrue(all(not on_terrace(x+.5,y+.5) for x,y in path));self.assertNotIn((12,8),self.g.network)
        e=self.enemy(x=12.5,y=8.5);self.g.tick(.05);self.assertEqual(self.g.bottles,20);self.assertEqual(e['layer'],'surface');self.assertEqual(self.g.health,100)
        for _ in range(50):self.g.tick(.05)
        self.assertEqual(self.g.bottles,19)
    def test_surface_mole_cannot_burrow_on_terrace(self):
        self.start();self.running();e=self.enemy(x=12.5,y=8.5,layer='surface',switch_at=0,can_steal_at=999)
        self.g.tick(.05);self.assertEqual(e['layer'],'surface');self.assertEqual(self.g.bottles,20)
    def test_fire_events_include_origin_target_radius_and_real_hit_or_miss(self):
        self.funded();self.act(self.a,'build',kind='sound',x=4,y=5);self.running();e=self.enemy(hp=200)
        with patch('server.random.random',return_value=0):self.g.tick(.05)
        fired=next(event for event in self.g.events if event['kind']=='fire');self.assertEqual(fired['weapon'],'sound');self.assertEqual(fired['x'],4.5);self.assertIn('tx',fired);self.assertEqual(fired['radius'],3)
        hit=next(event for event in self.g.events if event['kind']=='hit');self.assertEqual(hit['damage'],13)
        self.g.towers[0]['cool']=0;old=e['hp']
        with patch('server.random.random',return_value=1):self.g.tick(.05)
        self.assertEqual(e['hp'],old);self.assertEqual(self.g.events[-1]['kind'],'miss')
    def test_barrier_damage_and_destruction_have_feedback(self):
        self.funded();self.act(self.a,'build',kind='wall',x=4,y=5);t=self.g.towers[0];self.act(self.a,'upgrade',id=t['id'],choice='fast');self.running()
        e=self.enemy(x=3.5,y=5.5);e['path']=[(4,5)];e['revision']=self.g.path_revision;hp=t['hp'];self.g.tick(.1)
        self.assertLess(t['hp'],hp);self.assertGreaterEqual(t['damaged_at'],0);self.assertTrue(any(v['kind']=='infrastructure' for v in self.g.events))
        t['hp']=0;self.g.tick(.1);self.assertEqual(self.g.towers,[]);self.assertTrue(any(v['kind']=='destroyed' for v in self.g.events))


    def test_refill_cost_cap_and_does_not_cancel_returners(self):
        self.funded();self.g.bottles=17;self.g.pending=3;health=self.g.health;self.act(self.a,'buy_beer')
        self.assertEqual(self.g.bottles,18);self.assertEqual(self.g.money,450);self.assertEqual(self.g.pending,3);self.assertEqual(self.g.health,health)
        self.act(self.b,'buy_beer');self.act(self.a,'buy_beer');self.assertEqual(self.g.bottles,20);money=self.g.money
        with self.assertRaises(ValueError):self.act(self.b,'buy_beer')
        self.assertEqual(self.g.money,money)
    def test_refill_requires_money_and_running_round(self):
        with self.assertRaises(ValueError):self.act(self.a,'buy_beer')
        self.start();self.g.bottles=19;self.g.money=149
        with self.assertRaises(ValueError):self.act(self.a,'buy_beer')
        self.assertEqual(self.g.bottles,19);self.g.phase='lost';self.g.money=500
        with self.assertRaises(ValueError):self.act(self.a,'buy_beer')
    def test_shovel_purchase_waits_for_surface_enemy(self):
        self.funded()
        with self.assertRaises(ValueError):self.act(self.a,'buy_shovel')
        self.running();e=self.enemy()
        with self.assertRaises(ValueError):self.act(self.a,'buy_shovel')
        self.assertEqual(self.g.money,600);e['layer']='surface';self.act(self.a,'buy_shovel');self.assertEqual(self.g.money,550);self.assertEqual(self.g.players[0]['shovel_until'],8)
        with self.assertRaises(ValueError):self.act(self.a,'buy_shovel')
        self.assertEqual(self.g.money,550)
    def test_shovel_cooldown_surface_precision_and_expiry(self):
        self.funded();self.running();a=self.enemy(layer='surface');b=self.enemy();self.act(self.a,'buy_shovel')
        result=self.act(self.a,'shovel_hit',id=a['id'],x=a['x'],y=a['y']);self.assertTrue(result['hit']);self.assertEqual(a['hp'],0)
        with self.assertRaises(ValueError):self.act(self.a,'shovel_hit',id=b['id'],x=b['x'],y=b['y'])
        self.g.clock=1;self.assertFalse(self.act(self.a,'shovel_hit',id=b['id'],x=b['x'],y=b['y'])['hit']);self.assertGreater(b['hp'],0)
        self.g.clock=2;b['layer']='surface';self.assertFalse(self.act(self.a,'shovel_hit',id=b['id'],x=20,y=15)['hit'])
        self.g.clock=3;self.assertTrue(self.act(self.a,'shovel_hit',id=b['id'],x=b['x'],y=b['y'])['hit']);self.g.clock=8
        with self.assertRaises(ValueError):self.act(self.a,'shovel_hit',id=b['id'],x=b['x'],y=b['y'])
        self.assertEqual(self.g.players[0]['shovel_hits'],2)
    def test_shovel_allows_at_most_eight_valid_hits(self):
        self.funded();self.running();enemies=[self.enemy(layer='surface',hp=999) for _ in range(9)];self.act(self.a,'buy_shovel')
        for i,e in enumerate(enemies[:8]):
            self.g.clock=i;self.assertTrue(self.act(self.a,'shovel_hit',id=e['id'],x=e['x'],y=e['y'])['hit'])
        self.g.clock=8
        with self.assertRaises(ValueError):self.act(self.a,'shovel_hit',id=enemies[-1]['id'],x=enemies[-1]['x'],y=enemies[-1]['y'])
        self.assertGreater(enemies[-1]['hp'],0)
    def test_shovel_rejects_nonfinite_coordinates_without_spending_hit(self):
        self.funded();self.running();e=self.enemy(layer='surface');self.act(self.a,'buy_shovel')
        for x in [True,float('nan'),float('inf'),-1,25]:
            with self.assertRaises(ValueError):self.act(self.a,'shovel_hit',id=e['id'],x=x,y=e['y'])
        self.assertEqual(self.g.players[0]['shovel_next'],0)
    def test_shovel_can_help_in_another_players_bed_and_rewards_defender(self):
        self.funded();self.running();e=self.enemy(layer='surface',x=3.5,y=12.5);self.assertFalse(self.g.can_work(self.g.players[0],3,12));self.act(self.a,'buy_shovel')
        self.act(self.a,'shovel_hit',id=e['id'],x=e['x'],y=e['y']);self.g.tick(.05);self.assertEqual(self.g.players[0]['kills'],1);self.assertEqual(self.g.money,558)
    def test_shovel_pauses_during_empty_countdown(self):
        self.funded();self.running();e=self.enemy(layer='surface');self.act(self.a,'buy_shovel');self.g.enemies=[];self.g.tick(6);self.assertEqual(self.g.players[0]['shovel_until']-self.g.clock,8)
    def test_shovel_time_pauses_in_planning(self):
        self.funded();self.running();e=self.enemy(layer='surface');self.act(self.a,'buy_shovel');self.g.clock=2;self.g.phase='break';self.g.tick(1000)
        self.assertEqual(self.g.clock,2);self.assertEqual(self.g.players[0]['shovel_until']-self.g.clock,6)
        self.act(self.a,'reset');self.assertEqual(self.g.players[0]['shovel_until'],0)
    def test_traces_only_follow_travelled_underground_edges(self):
        self.start();self.assertEqual(self.g.public()['traces'],[]);self.running();e=self.enemy()
        for _ in range(45):self.g.tick(.1)
        traces=self.g.public()['traces'];self.assertTrue(traces)
        for ax,ay,bx,by in traces:self.assertEqual(max(abs(ax-bx),abs(ay-by)),1);self.assertIn((ax,ay),self.g.network);self.assertIn((bx,by),self.g.network)
        self.g.dug_edges.clear();e['layer']='surface';e['switch_at']=999
        for _ in range(20):self.g.tick(.1)
        self.assertEqual(self.g.public()['traces'],[]);self.act(self.a,'reset');self.assertEqual(self.g.dug_edges,set())
    def test_wave_curve_has_six_seconds_warning_and_gradual_counts(self):
        self.start();counts=[]
        for wave in range(1,6):
            self.g.wave=wave-1;self.g.phase='break';self.g.begin_wave();counts.append(len(self.g.queue));self.assertGreaterEqual(min(q['at'] for q in self.g.queue)-self.g.clock,6)
        self.assertEqual(counts,[4,6,8,10,12])
    def test_first_wave_balanced_defence_no_stolen_beer_across_fifty_seeds(self):
        positions=[('sound',8,8),('gnome',9,9),('sound',16,8),('gnome',15,9),('sound',12,5),('gnome',13,6),('sound',12,11),('gnome',13,10)]
        for seed in range(50):
            random.seed(seed);g=Game();a=g.command(dict(action='join',name='A'));b=g.command(dict(action='join',name='B'));g.command(dict(action='start',token=a['token']))
            for player in [a,b]:g.command(dict(action='invest',token=player['token'],amount=20))
            for kind,x,y in positions:g.command(dict(action='build',token=a['token'],kind=kind,x=x,y=y))
            g.command(dict(action='next',token=a['token']))
            for _ in range(1800):
                g.tick(.1)
                if g.phase!='wave':break
            self.assertEqual(g.phase,'break',seed);self.assertEqual(g.bottles,20,seed)

if __name__=='__main__':unittest.main(verbosity=2)
