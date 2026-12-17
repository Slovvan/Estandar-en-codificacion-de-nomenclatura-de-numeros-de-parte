import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';

@Injectable()
export class StandardSchemaPipe implements PipeTransform {
  async transform(value: unknown, metadata: ArgumentMetadata): Promise<unknown> {
    const schema = metadata.schema;
    if (!schema) {
      return value;
    }

    const result = await schema['~standard'].validate(value);
    if (result.issues) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: result.issues,
      });
    }

    return result.value;
  }
}
