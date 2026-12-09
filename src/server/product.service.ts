import { Injectable } from '@nestjs/common';
import {
  CreateProductRequest,
  Product,
} from '../common/interfaces/product.interface';

@Injectable()
export class ProductService {
  private products: Product[] = [
    { id: 1, name: 'Teclado Mecânico', price: 349.9 },
    { id: 2, name: 'Mouse Sem Fio', price: 199.5 },
  ];

  private nextId = 3;

  findOne(id: number): Product | undefined {
    return this.products.find((product) => product.id === id);
  }

  findAll(): Product[] {
    return [...this.products];
  }

  create(data: CreateProductRequest): Product {
    const product: Product = {
      id: this.nextId++,
      name: data.name,
      price: data.price,
    };
    this.products.push(product);
    
    return product;
  }
}
