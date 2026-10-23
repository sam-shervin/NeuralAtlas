import type { ComponentType } from 'react';
import type { TopicId } from '@/data/topics';
import { ActivationSim } from './ActivationSim';
import { AttentionSim } from './AttentionSim';
import { BackpropSim } from './BackpropSim';
import { ConvolutionSim } from './ConvolutionSim';
import { DescentSim } from './DescentSim';
import { ForwardSim } from './ForwardSim';
import { PerceptronSim } from './PerceptronSim';
import { PlaygroundSim } from './PlaygroundSim';
import type { SimProps } from './shared';

export const SIMULATIONS: Record<TopicId, ComponentType<SimProps>> = {
  perceptron: PerceptronSim,
  activations: ActivationSim,
  forward: ForwardSim,
  backprop: BackpropSim,
  descent: DescentSim,
  playground: PlaygroundSim,
  convolution: ConvolutionSim,
  attention: AttentionSim,
};
