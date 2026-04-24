package com.dealerspot.dto;

public record CarDto(
    String id,
    String make,
    String model,
    int year,
    String color,
    double price,
    String vin,
    int kmsDriven,
    double profitMarginPercent,
    boolean insuranceValid,
    String insuranceDetails) {}
