package com.dealerspot.dto;

public record CarCreateRequest(
    String make,
    String model,
    Integer year,
    String color,
    Double price,
    String vin,
    Integer kmsDriven,
    Double profitMarginPercent,
    Boolean insuranceValid,
    String insuranceDetails) {}
