import json, os, random, tempfile, time, unittest
from pathlib import Path
from unittest.mock import patch
from server import Game
from savegame import GameStore
from migrate_planning_save import migrate

class SaveTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup);self.path=Path(self.temp.name)/'state.json';self.store=GameStore(self.path)
        self.g=Game();self.a=self.g.command(dict(action='join',name='Anna'));self.g.command(dict(action='join',name='Ben'));self.g.command(dict(action='start',token=self.a['token']));self.g.command(dict(action='invest',token=self.a['token'],amount=20));self.g.command(dict(action='build',token=self.a['token'],kind='sound',x=8,y=8));self.g.begin_wave()
        for _ in range(160):self.g.tick(.05)
    def test_roundtrip_running_wave_and_auth(self):
        g=self.g;self.assertTrue(self.store.save(g));restored=self.store.load(Game)
        for name in ('players','money','phase','wave','clock','towers','enemies','queue','hills','network','dug_edges','pending'):
            self.assertEqual(getattr(restored,name),getattr(g,name),name)
        before=restored.clock;restored.tick(100);self.assertEqual(restored.clock,before);self.assertTrue(restored.paused)
        restored.command(dict(action='resume',token=self.a['token']));restored.tick(.05);self.assertGreater(restored.clock,before)
        self.assertNotIn('token',restored.public()['players'][0])
        if os.name=='posix':self.assertEqual(os.stat(self.path).st_mode&0o777,0o600)
    def test_umlauts_survive_roundtrip(self):
        self.g.players[0]['name']='Jürgen Größe Í';self.assertTrue(self.store.save(self.g));self.assertEqual(self.store.load(Game).players[0]['name'],'Jürgen Größe Í')
    def test_rng_is_continued(self):
        self.store.save(self.g);expected=random.random();self.store.load(Game);self.assertEqual(random.random(),expected)
    def test_pause_host_only_and_no_spending(self):
        with self.assertRaises(ValueError):self.g.command(dict(action='pause',token=self.g.players[1]['token']))
        self.g.command(dict(action='pause',token=self.a['token']));clock=self.g.clock;money=self.g.money
        with self.assertRaises(ValueError):self.g.command(dict(action='invest',token=self.a['token'],amount=1))
        self.g.tick(100);self.assertEqual(self.g.clock,clock);self.assertEqual(self.g.money,money)
    def test_backup_recovers_damaged_primary(self):
        self.g.money=50;self.store.save(self.g);self.g.money=100;self.store.save(self.g);self.path.write_text('{broken')
        recovered=self.store.load(Game);self.assertEqual(recovered.money,50);self.assertTrue(self.path.with_suffix('.json.damaged').exists())
    def test_invalid_save_is_preserved(self):
        self.path.write_text('{broken')
        with self.assertRaises(ValueError):self.store.load(Game)
        self.assertEqual(self.path.read_text(),'{broken')
    def test_failed_atomic_replace_keeps_previous_save(self):
        self.store.save(self.g);old=self.path.read_bytes();self.g.money+=20
        with patch('savegame.os.replace',side_effect=OSError('disk error')):self.assertFalse(self.store.save(self.g))
        self.assertEqual(self.path.read_bytes(),old)
    def test_downtime_does_not_consume_timers(self):
        self.store.save(self.g);position=self.store.capture(self.g)['audio_elapsed_ms']
        with patch('savegame.time.monotonic',return_value=time.monotonic()+10000):restored=self.store.load(Game)
        self.assertEqual(restored.clock,self.g.clock);self.assertEqual(restored.queue,self.g.queue)
        self.assertAlmostEqual(restored.pause_started_ms-restored.audio_epoch_ms,position,delta=20)
    def test_first_build_phase_migration_and_single_use_codes(self):
        g=Game();a=g.command(dict(action='join',name='A'));g.command(dict(action='join',name='B'));g.command(dict(action='start',token=a['token']));g.command(dict(action='invest',token=a['token'],amount=9))
        imported=migrate(g.public(),self.path);p=imported.players[0];code=p['recovery_code'];self.assertEqual(imported.money,90);self.assertTrue(imported.paused)
        self.assertNotIn('recovery_code',imported.public()['players'][0]);result=imported.command(dict(action='recover',id=p['id'],code=code));self.assertEqual(result['id'],p['id'])
        with self.assertRaises(ValueError):imported.command(dict(action='recover',id=p['id'],code=code))
    def test_active_wave_migration_is_refused(self):
        with self.assertRaises(ValueError):migrate(self.g.public(),self.path)
