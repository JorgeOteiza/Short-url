import unittest

from backend.utils import ALPHABET, generate_short_id


class GenerateShortIdTests(unittest.TestCase):
    def test_default_length_and_alphabet(self):
        short_id = generate_short_id()
        self.assertEqual(len(short_id), 7)
        self.assertTrue(all(character in ALPHABET for character in short_id))

    def test_custom_length(self):
        self.assertEqual(len(generate_short_id(12)), 12)

    def test_values_are_not_constant(self):
        self.assertGreater(len({generate_short_id() for _ in range(20)}), 1)


if __name__ == "__main__":
    unittest.main()
