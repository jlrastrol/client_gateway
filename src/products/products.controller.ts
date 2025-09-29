import { Controller, Post, Get, Param, Patch, Delete, Body, Inject, Query, BadRequestException, HttpStatus, ParseIntPipe} from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { catchError } from 'rxjs';
import { PaginationDto } from 'src/common';
import { NATS_SERVICE } from 'src/config';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Controller('products')
export class ProductsController {
  constructor(
    @Inject(NATS_SERVICE) private readonly client: ClientProxy
  ) {}

  @Post()
  createProduct(@Body() createProduct: CreateProductDto){
    return this.client.send({cmd: 'create_product'}, createProduct);
  }

  @Get()
  findAllProducts(@Query() paginationDto: PaginationDto){
    return this.client.send({cmd: 'find_all_products'}, { 
      page: paginationDto.page, 
      limit: paginationDto.limit 
    });
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: string){
    return this.client
    .send({cmd: 'find_one_product'}, {id})
    .pipe( catchError( err => {
      throw new RpcException({
        message: err.message,
        status: HttpStatus.NOT_FOUND
      });
    }));
  }

  @Patch(':id')
  updateProduct(@Param('id', ParseIntPipe) id: number, @Body() updateProductDto: UpdateProductDto){
    return this.client
    .send({cmd: 'update_product'}, {id, ...updateProductDto})
    .pipe( catchError( err => {
      throw new RpcException({
        message: err.message,
        status: HttpStatus.NOT_FOUND
      });
    }
    ));
  }

  @Delete(':id')
  deleteProduct(@Param('id', ParseIntPipe) id: string){
    return this.client.send({cmd: 'delete_product'}, {id})
    .pipe( catchError( err => {
      throw new RpcException({
        message: err.message,
        status: HttpStatus.NOT_FOUND
      });
    }
    ));
  }
}
