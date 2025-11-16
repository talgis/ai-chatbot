import { IsString, IsOptional, IsIn } from 'class-validator';

export class CreateConversationDto {
  @IsString()
  @IsOptional()
  title?: string;
}

export class ExportConversationDto {
  @IsString()
  @IsIn(['json', 'markdown'])
  format: 'json' | 'markdown';
}
