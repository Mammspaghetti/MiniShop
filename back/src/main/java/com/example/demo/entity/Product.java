package com.example.demo.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "products")
public class Product {
	   @Id
	   @GeneratedValue(strategy = GenerationType.IDENTITY)
	
	   private Long id;
	   private String name;
	   private Double price;
	   private Integer stock;

	   public Product(String name, Double price, Integer stock) {
		   	this.name = name;
		   	this.price = price;
		   	this.stock = stock;
	   }
	   
	   public String getProductName() {
		   return this.name;
	   }
	   
	   public void setProductName(String name) {
		   this.name = name;
	   }
	   
	   public Double getProductPrice() {
		   return this.price;
	   }
	   
	   public void setProductPrice(Double price) {
		   this.price = price;
	   }
	   
}