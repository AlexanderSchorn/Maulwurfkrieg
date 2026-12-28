"""Server-selected musical dramaturgy, without changing game balance."""
import unittest
from server import Game

class MusicTests(unittest.TestCase):
    def test_music_follows_phase_wave_and_special_enemies(self):
        g=Game();self.assertEqual(g.public()['audio_track'],'lobby')
        g.phase='break';g.event('start');self.assertEqual(g.public()['audio_track'],'building')
        g.phase='wave';g.wave=1;g.event('warning');self.assertEqual(g.audio_track,'battle-low')
        g.enemies=[dict(hp=10,kind='specialist')];g.event('spawn');self.assertEqual(g.audio_track,'battle-medium')
        g.enemies=[];g.event('repelled');self.assertEqual(g.audio_track,'battle-medium')
        g.enemies=[dict(hp=10,kind='officer')];g.event('spawn');self.assertEqual(g.audio_track,'battle-high')
        g.phase='break';g.enemies=[];g.event('clear');self.assertEqual(g.audio_track,'building')
        g.phase='wave';g.wave=2;g.event('warning');self.assertEqual(g.audio_track,'battle-low')
        g.wave=3;g.event('warning');self.assertEqual(g.audio_track,'battle-medium')
        g.wave=5;g.event('warning');self.assertEqual(g.audio_track,'battle-high')
        g.phase='won';g.event('won');self.assertIsNone(g.audio_track)
    def test_large_attacks_and_returners_escalate(self):
        g=Game();g.phase='wave';g.wave=1
        g.enemies=[dict(hp=10,kind='column') for _ in range(4)];g.event('spawn');self.assertEqual(g.audio_track,'battle-medium')
        g.enemies=[];g.specials=[dict(id='dancer')];g.event('warning');self.assertEqual(g.audio_track,'battle-high')
    def test_track_timestamp_is_stable_until_a_change(self):
        g=Game();anchor=g.audio_track_at_ms;g.event('coin');self.assertEqual(g.audio_track_at_ms,anchor)
        g.phase='break';g.event('start');self.assertGreaterEqual(g.audio_track_at_ms,anchor)
        anchor=g.audio_track_at_ms;g.event('build');self.assertEqual(g.audio_track_at_ms,anchor)
