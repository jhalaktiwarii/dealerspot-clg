package com.dealerspot.controller;

import com.dealerspot.dto.CarCreateRequest;
import com.dealerspot.dto.CarDto;
import com.dealerspot.dto.CarUpdateRequest;
import com.dealerspot.service.CarService;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CarController {

  private final CarService carService;

  public CarController(CarService carService) {
    this.carService = carService;
  }

  @GetMapping("/health")
  public Map<String, Object> health() {
    return Map.of("ok", true, "store", "java-jpa-h2");
  }

  @GetMapping("/cars")
  public List<CarDto> list() {
    return carService.list();
  }

  @GetMapping("/cars/{id}")
  public CarDto get(@PathVariable long id) {
    return carService.get(id);
  }

  @PostMapping("/cars")
  @ResponseStatus(HttpStatus.CREATED)
  public CarDto create(@RequestBody CarCreateRequest body) {
    return carService.create(body);
  }

  @PutMapping("/cars/{id}")
  public CarDto update(@PathVariable long id, @RequestBody CarUpdateRequest body) {
    return carService.update(id, body);
  }

  @DeleteMapping("/cars/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable long id) {
    carService.delete(id);
  }
}
