import unittest

from backend.observability import RateLimiter


class RateLimiterTests(unittest.TestCase):
    def test_blocks_requests_over_the_limit(self):
        limiter = RateLimiter(requests=2, window_seconds=60)

        self.assertEqual(limiter.check("client", now=0), (True, 0))
        self.assertEqual(limiter.check("client", now=1), (True, 0))
        allowed, retry_after = limiter.check("client", now=2)

        self.assertFalse(allowed)
        self.assertGreater(retry_after, 0)

    def test_allows_requests_after_the_window(self):
        limiter = RateLimiter(requests=1, window_seconds=10)
        limiter.check("client", now=0)

        self.assertEqual(limiter.check("client", now=11), (True, 0))

    def test_keeps_clients_independent(self):
        limiter = RateLimiter(requests=1, window_seconds=60)
        limiter.check("client-a", now=0)

        self.assertEqual(limiter.check("client-b", now=1), (True, 0))
