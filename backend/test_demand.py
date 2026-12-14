from demand import demand_curve


def test_curve_has_24_hourly_values():
    # Checks that we get one demand value for each hour of the day.
    # Arrange
    expected_length = 24
    # Act
    hours, demand = demand_curve()
    # Assert
    assert len(hours) == expected_length
    assert len(demand) == expected_length


def test_evening_peak_is_the_highest_demand():
    # Checks that demand peaks at 7pm (hour 19) at 32,000 MW.
    # Arrange
    expected_peak_hour = 19
    expected_peak_mw = 32000
    # Act
    hours, demand = demand_curve()
    # Assert
    assert demand.index(max(demand)) == expected_peak_hour
    assert max(demand) == expected_peak_mw
