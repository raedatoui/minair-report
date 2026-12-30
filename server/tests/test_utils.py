"""Key conversion and AQI sums. Flask, the database and Cloud Storage are stood in for, so nothing is contacted."""

import os
import sys
import types
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def stand_in(name, **attributes):
    module = types.ModuleType(name)
    module.__dict__.update(attributes)
    return module


storage = stand_in('google.cloud.storage', Client=mock.MagicMock())
cloud = stand_in('google.cloud', storage=storage)

with mock.patch.dict(sys.modules, {
    'dotenv': stand_in('dotenv', load_dotenv=lambda: None),
    'flask': stand_in('flask'),
    'requests': stand_in('requests'),
    'google': stand_in('google', cloud=cloud),
    'google.cloud': cloud,
    'google.cloud.storage': storage,
    'sensor.models.sensor_point': stand_in('sensor.models.sensor_point'),
}):
    from sensor.logic import sensor_logic
    from sensor.utils.api_utils import convert_json


class ConvertJsonTest(unittest.TestCase):
    def test_camel_cases_keys_at_every_depth_and_leaves_values(self):
        data = [{'aqi_idx_2_5': 1, 'stats': {'pm25_10minute': {'cat_idx': 'a_b'}}, 'list': [{'um_count_0_3': 2}, 3]}]

        self.assertEqual(
            convert_json(data),
            [{'aqiIdx25': 1, 'stats': {'pm2510Minute': {'catIdx': 'a_b'}}, 'list': [{'umCount03': 2}, 3]}],
        )


class AqiTest(unittest.TestCase):
    def test_pm25_breakpoints(self):
        cases = [(0, 0), (12, 50), (12.1, 51), (35.4, 100), (35.49, 100), (35.5, 101), (55.5, 151), (150.5, 201), (500.4, 500)]
        for concentration, aqi in cases:
            self.assertEqual(sensor_logic.aqi_pm_25(concentration), aqi, concentration)

    def test_pm10_breakpoints(self):
        for concentration, aqi in [(0, 0), (54.9, 50), (55, 51), (154, 100), (155, 101), (425, 301), (604, 500)]:
            self.assertEqual(sensor_logic.api_pm_10(concentration), aqi, concentration)

    def test_category_changes_above_each_limit(self):
        for aqi, index in [(50, 0), (51, 1), (100, 1), (101, 2), (151, 3), (201, 4), (301, 5), (401, 6), (501, 7)]:
            self.assertEqual(sensor_logic.aqi_cat(aqi)[1], index, aqi)

    def test_share_of_readings_under_a_limit_or_inside_a_range(self):
        readings = [{'humidity': value} for value in (39, 40, 50, 60)]

        self.assertEqual(sensor_logic.compute_averages(readings, 4, 'humidity', 50), 0.5)
        self.assertEqual(sensor_logic.compute_averages_range(readings, 4, 'humidity', 40, 60), 0.25)


if __name__ == '__main__':
    unittest.main()
