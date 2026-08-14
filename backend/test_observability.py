import unittest
from types import SimpleNamespace
from unittest.mock import patch

from backend.observability import RateLimiter, get_client_key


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


class ClientKeyTests(unittest.TestCase):
    def test_uses_cloudflare_address_on_render(self):
        request = SimpleNamespace(
            headers={"CF-Connecting-IP": "203.0.113.42"},
            client=SimpleNamespace(host="render-proxy"),
        )
        with patch.dict("os.environ", {"RENDER": "true"}):
            self.assertEqual(get_client_key(request), "203.0.113.42")

    def test_does_not_trust_forwarded_address_locally(self):
        request = SimpleNamespace(
            headers={"CF-Connecting-IP": "203.0.113.42"},
            client=SimpleNamespace(host="127.0.0.1"),
        )
        with patch.dict("os.environ", {}, clear=True):
            self.assertEqual(get_client_key(request), "127.0.0.1")
