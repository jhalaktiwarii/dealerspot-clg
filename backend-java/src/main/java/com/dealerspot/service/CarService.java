package com.dealerspot.service;

import com.dealerspot.dto.CarCreateRequest;
import com.dealerspot.dto.CarDto;
import com.dealerspot.dto.CarUpdateRequest;
import com.dealerspot.entity.Car;
import com.dealerspot.repository.CarRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CarService {

  private final CarRepository carRepository;

  public CarService(CarRepository carRepository) {
    this.carRepository = carRepository;
  }

  public List<CarDto> list() {
    return carRepository.findAll().stream().map(this::toDto).toList();
  }

  public CarDto get(long id) {
    return carRepository.findById(id).map(this::toDto).orElseThrow(this::notFound);
  }

  public CarDto create(CarCreateRequest req) {
    if (req.make() == null || req.make().isBlank()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "make required");
    }
    if (req.model() == null || req.model().isBlank()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "model required");
    }
    Car car = new Car();
    applyCreate(car, req);
    return toDto(carRepository.save(car));
  }

  public CarDto update(long id, CarUpdateRequest req) {
    Car car =
        carRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (req.make() != null) car.setMake(req.make());
    if (req.model() != null) car.setModel(req.model());
    if (req.year() != null) car.setYear(req.year());
    if (req.color() != null) car.setColor(req.color());
    if (req.price() != null) car.setPrice(req.price());
    if (req.vin() != null) car.setVin(req.vin());
    if (req.kmsDriven() != null) car.setKmsDriven(Math.max(0, req.kmsDriven()));
    if (req.profitMarginPercent() != null) {
      car.setProfitMarginPercent(Math.max(0, req.profitMarginPercent()));
    }
    if (req.insuranceValid() != null) car.setInsuranceValid(req.insuranceValid());
    if (req.insuranceDetails() != null) car.setInsuranceDetails(req.insuranceDetails());
    return toDto(carRepository.save(car));
  }

  public void delete(long id) {
    if (!carRepository.existsById(id)) throw notFound();
    carRepository.deleteById(id);
  }

  private ResponseStatusException notFound() {
    return new ResponseStatusException(HttpStatus.NOT_FOUND, "Not found");
  }

  private CarDto toDto(Car c) {
    return new CarDto(
        String.valueOf(c.getId()),
        c.getMake(),
        c.getModel(),
        c.getYear(),
        c.getColor(),
        c.getPrice(),
        c.getVin() != null ? c.getVin() : "",
        c.getKmsDriven() != null ? c.getKmsDriven() : 0,
        c.getProfitMarginPercent() != null ? c.getProfitMarginPercent() : 0.0,
        c.getInsuranceValid() != null && c.getInsuranceValid(),
        c.getInsuranceDetails() != null ? c.getInsuranceDetails() : "");
  }

  private void applyCreate(Car car, CarCreateRequest req) {
    int y = req.year() != null ? req.year() : java.time.Year.now().getValue();
    double p = req.price() != null ? req.price() : 0.0;
    int kms = req.kmsDriven() != null ? Math.max(0, req.kmsDriven()) : 0;
    double margin = req.profitMarginPercent() != null ? Math.max(0, req.profitMarginPercent()) : 0.0;
    boolean ins = req.insuranceValid() != null && req.insuranceValid();
    String insDet = req.insuranceDetails() != null ? req.insuranceDetails() : "";

    car.setMake(req.make().trim());
    car.setModel(req.model().trim());
    car.setYear(y);
    car.setColor(req.color() != null ? req.color().trim() : "");
    car.setPrice(p);
    car.setVin(req.vin() != null ? req.vin().trim() : "");
    car.setKmsDriven(kms);
    car.setProfitMarginPercent(margin);
    car.setInsuranceValid(ins);
    car.setInsuranceDetails(insDet);
  }
}
