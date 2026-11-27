
@booking
Feature: Travel booking journey
  As a traveller
  I want to reserve a trip
  So that my booking is stored and confirmed

  @TestCaseKey=BAITF-T8
  @smoke @database
  Scenario: Create a booking and verify it in PostgreSQL
    Given I open the Northstar booking page
    When I submit a booking for "Tokyo" with email "qa.taylor@example.com"
    Then I should see a booking confirmation
    And the booking should be persisted in PostgreSQL

  @TestCaseKey=BAITF-T7
  @negative
  Scenario: Reject a booking with an invalid passenger count through the API
    When I submit a booking with 0 passengers through the API
    Then the booking API should reject the request

  @TestCaseKey=BAITF-T11
  @visual
  Scenario: Booking page visual baseline
    Given I open the Northstar booking page
    Then the booking page should match its visual baseline
