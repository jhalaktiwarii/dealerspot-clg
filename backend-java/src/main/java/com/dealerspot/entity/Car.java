package com.dealerspot.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "cars")
public class Car {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false)
  private String make;

  @Column(nullable = false)
  private String model;

  @Column(nullable = false)
  private Integer year;

  @Column(nullable = false)
  private String color;

  @Column(nullable = false)
  private Double price;

  @Column(length = 64)
  private String vin = "";

  @Column(nullable = false)
  private Integer kmsDriven = 0;

  @Column(nullable = false)
  private Double profitMarginPercent = 0.0;

  @Column(nullable = false)
  private Boolean insuranceValid = false;

  @Column(length = 500)
  private String insuranceDetails = "";

  public Long getId() {
    return id;
  }

  public void setId(Long id) {
    this.id = id;
  }

  public String getMake() {
    return make;
  }

  public void setMake(String make) {
    this.make = make;
  }

  public String getModel() {
    return model;
  }

  public void setModel(String model) {
    this.model = model;
  }

  public Integer getYear() {
    return year;
  }

  public void setYear(Integer year) {
    this.year = year;
  }

  public String getColor() {
    return color;
  }

  public void setColor(String color) {
    this.color = color;
  }

  public Double getPrice() {
    return price;
  }

  public void setPrice(Double price) {
    this.price = price;
  }

  public String getVin() {
    return vin;
  }

  public void setVin(String vin) {
    this.vin = vin != null ? vin : "";
  }

  public Integer getKmsDriven() {
    return kmsDriven;
  }

  public void setKmsDriven(Integer kmsDriven) {
    this.kmsDriven = kmsDriven != null ? kmsDriven : 0;
  }

  public Double getProfitMarginPercent() {
    return profitMarginPercent;
  }

  public void setProfitMarginPercent(Double profitMarginPercent) {
    this.profitMarginPercent = profitMarginPercent != null ? profitMarginPercent : 0.0;
  }

  public Boolean getInsuranceValid() {
    return insuranceValid;
  }

  public void setInsuranceValid(Boolean insuranceValid) {
    this.insuranceValid = insuranceValid != null ? insuranceValid : false;
  }

  public String getInsuranceDetails() {
    return insuranceDetails;
  }

  public void setInsuranceDetails(String insuranceDetails) {
    this.insuranceDetails = insuranceDetails != null ? insuranceDetails : "";
  }
}
