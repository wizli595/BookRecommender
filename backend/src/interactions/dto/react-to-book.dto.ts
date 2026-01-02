import { IsEnum } from 'class-validator';
import { ReactionType } from '../types/reaction.enum';

export class ReactToBookDto {
  @IsEnum(ReactionType)
  reactionType: ReactionType;
}
