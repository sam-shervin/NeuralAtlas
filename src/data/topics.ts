import { palette } from '@/theme';

export type TopicId =
  | 'perceptron'
  | 'activations'
  | 'forward'
  | 'backprop'
  | 'descent'
  | 'playground'
  | 'convolution'
  | 'attention';

export type QuizItem = {
  question: string;
  options: string[];
  answer: number;
  explain: string;
};

export type Topic = {
  id: TopicId;
  index: string;
  title: string;
  /** Short italic kicker shown under the title. */
  kicker: string;
  summary: string;
  /** Hero colour for this topic's screen. Must keep white status bar icons legible. */
  tint: string;
  /** Pastel card colour on the home screen. */
  pastel: string;
  minutes: number;
  level: 'Foundations' | 'Core' | 'Advanced';
  simTitle: string;
  simHint: string;
  formula: { label: string; expr: string; legend: string[] };
  sections: { heading: string; body: string }[];
  takeaways: string[];
  quiz: QuizItem[];
};

export const TOPICS: Topic[] = [
  {
    id: 'perceptron',
    index: '01',
    title: 'The Perceptron',
    kicker: 'one neuron, one line',
    summary:
      'The simplest learning machine: weigh the inputs, add a bias, and fire if the sum crosses zero.',
    tint: palette.indigo600,
    pastel: palette.lilacSoft,
    minutes: 6,
    level: 'Foundations',
    simTitle: 'Draw the decision boundary',
    simHint:
      'Drag the weights and bias to separate the two classes, or press Learn to let the perceptron rule do it for you.',
    formula: {
      label: 'Perceptron output',
      expr: 'ŷ = step(w₁x₁ + w₂x₂ + b)',
      legend: [
        'w — how much each input matters',
        'b — shifts the boundary',
        'step — fires 1 if the sum ≥ 0',
      ],
    },
    sections: [
      {
        heading: 'A neuron is a weighted vote',
        body: 'Each input is multiplied by a weight that says how much it matters and in which direction. The products are summed with a bias. If the total is positive, the neuron outputs 1; otherwise 0.',
      },
      {
        heading: 'Geometry: it draws a line',
        body: 'Setting w₁x₁ + w₂x₂ + b = 0 describes a straight line in the plane. Everything on one side is class 1, everything on the other is class 0. The weights rotate the line; the bias slides it.',
      },
      {
        heading: 'Learning by nudging',
        body: 'When the perceptron misclassifies a point, it nudges the weights toward that point (or away from it): w ← w + η·(y − ŷ)·x. If the data is linearly separable, this rule is guaranteed to converge.',
      },
      {
        heading: 'The famous limitation',
        body: 'A single perceptron can only draw one straight line, so it cannot solve XOR. Stacking neurons into layers — with a non-linearity in between — removes that limit.',
      },
    ],
    takeaways: [
      'Weights rotate the boundary, bias shifts it.',
      'Perceptron learning converges on linearly separable data.',
      'One neuron cannot solve XOR — you need layers.',
    ],
    quiz: [
      {
        question: 'What does increasing the bias b do to the decision line?',
        options: [
          'Rotates it',
          'Shifts it without rotating',
          'Makes it curved',
          'Nothing',
        ],
        answer: 1,
        explain:
          'The bias changes the intercept only, so the line slides parallel to itself.',
      },
      {
        question: 'Why can a single perceptron not learn XOR?',
        options: [
          'XOR needs more data',
          'The learning rate is too small',
          'XOR is not linearly separable',
          'XOR has negative inputs',
        ],
        answer: 2,
        explain:
          'No single straight line splits XOR’s classes; you need at least two lines (a hidden layer).',
      },
    ],
  },
  {
    id: 'activations',
    index: '02',
    title: 'Activation Functions',
    kicker: 'where the curve comes from',
    summary:
      'Without a non-linearity, a deep network collapses into a single linear map. Activations bend the space.',
    tint: '#0B7A5C',
    pastel: palette.mintSoft,
    minutes: 5,
    level: 'Foundations',
    simTitle: 'Probe the curve',
    simHint:
      'Switch functions to watch the curve morph. Drag the probe to read f(x) and its slope f′(x).',
    formula: {
      label: 'Rectified Linear Unit',
      expr: 'ReLU(x) = max(0, x)',
      legend: [
        'Zero for negatives',
        'Identity for positives',
        'Gradient is 0 or 1',
      ],
    },
    sections: [
      {
        heading: 'Why we need them',
        body: 'Stacking linear layers gives another linear layer: W₂(W₁x) = (W₂W₁)x. An activation applied after each layer lets the network carve curved, piecewise, or folded decision boundaries.',
      },
      {
        heading: 'Sigmoid and tanh saturate',
        body: 'Both squash inputs into a bounded range. Far from zero they go flat, so their gradient vanishes — deep stacks of them learn slowly. Tanh is zero-centred, which usually helps.',
      },
      {
        heading: 'ReLU made deep learning practical',
        body: 'ReLU is cheap and its gradient is exactly 1 for positive inputs, so signals pass through many layers without shrinking. Its weakness: units stuck below zero get no gradient (“dying ReLU”). Leaky ReLU keeps a small slope.',
      },
      {
        heading: 'GELU in transformers',
        body: 'GELU weights an input by the probability it is positive under a Gaussian. It is smooth around zero and is the default in most modern transformer blocks.',
      },
    ],
    takeaways: [
      'Non-linearity is what makes depth useful.',
      'Saturating functions cause vanishing gradients.',
      'ReLU-family functions keep gradients alive.',
    ],
    quiz: [
      {
        question: 'What is the derivative of sigmoid at x = 0?',
        options: ['0', '0.25', '0.5', '1'],
        answer: 1,
        explain:
          'σ′(x) = σ(x)(1 − σ(x)) = 0.5 × 0.5 = 0.25 — its maximum value.',
      },
      {
        question:
          'A network with 10 linear layers and no activations is equivalent to…',
        options: [
          'A 10-layer MLP',
          'A single linear layer',
          'A convolutional net',
          'A decision tree',
        ],
        answer: 1,
        explain: 'Composing linear maps yields one linear map.',
      },
    ],
  },
  {
    id: 'forward',
    index: '03',
    title: 'Forward Propagation',
    kicker: 'signals flowing through layers',
    summary:
      'Inputs ripple layer by layer — weighted sums, activations, repeat — until the output layer makes a prediction.',
    tint: '#1A56DB',
    pastel: palette.skySoft,
    minutes: 7,
    level: 'Core',
    simTitle: 'Fire the network',
    simHint:
      'Set the inputs, then Propagate. Watch each layer light up as activations flow left to right.',
    formula: {
      label: 'One layer, vectorised',
      expr: 'a⁽ˡ⁾ = f(W⁽ˡ⁾ a⁽ˡ⁻¹⁾ + b⁽ˡ⁾)',
      legend: [
        'W — weight matrix of layer l',
        'a — activations (layer outputs)',
        'f — activation function',
      ],
    },
    sections: [
      {
        heading: 'Layers are matrix multiplies',
        body: 'Each layer multiplies the previous activations by a weight matrix, adds a bias vector, and applies an activation. Doing it for a whole batch at once is why GPUs are so good at deep learning.',
      },
      {
        heading: 'Hidden layers build features',
        body: 'Early layers detect simple patterns; later layers combine them into more abstract ones. Nobody programs these features — they emerge from training.',
      },
      {
        heading: 'Softmax turns scores into probabilities',
        body: 'For classification, the final layer’s raw scores (logits) go through softmax: exponentiate, then normalise so they sum to 1.',
      },
    ],
    takeaways: [
      'Forward pass = repeated (multiply, add, activate).',
      'Hidden layers learn their own features.',
      'Softmax converts logits to probabilities.',
    ],
    quiz: [
      {
        question: 'A layer maps 4 inputs to 3 outputs. What is the shape of W?',
        options: ['4 × 3', '3 × 4', '4 × 4', '3 × 3'],
        answer: 1,
        explain:
          'W has one row per output unit and one column per input: 3 × 4.',
      },
      {
        question: 'Softmax outputs always…',
        options: [
          'Are between −1 and 1',
          'Sum to 1',
          'Are integers',
          'Equal the logits',
        ],
        answer: 1,
        explain:
          'Softmax normalises exponentiated scores so they form a probability distribution.',
      },
    ],
  },
  {
    id: 'backprop',
    index: '04',
    title: 'Backpropagation',
    kicker: 'the chain rule, walked backwards',
    summary:
      'To learn, every weight needs to know how it affected the loss. Backprop answers that for all of them in one backward sweep.',
    tint: '#C2331A',
    pastel: palette.coralSoft,
    minutes: 9,
    level: 'Core',
    simTitle: 'Step through the graph',
    simHint:
      'Tap Step to run the forward pass node by node, then the backward pass. Then Update to apply gradient descent.',
    formula: {
      label: 'Chain rule',
      expr: '∂L/∂w = ∂L/∂ŷ · ∂ŷ/∂z · ∂z/∂w',
      legend: [
        'Multiply local derivatives',
        'along the path from loss to weight',
        'reuse shared terms — that is backprop',
      ],
    },
    sections: [
      {
        heading: 'A computational graph',
        body: 'Any network is a graph of simple operations: multiply, add, activate, compare to target. Each node knows its own local derivative.',
      },
      {
        heading: 'Forward stores, backward reuses',
        body: 'The forward pass caches every intermediate value. The backward pass starts at the loss with gradient 1 and multiplies local derivatives as it walks back, handing each node its share of the blame.',
      },
      {
        heading: 'Why it is efficient',
        body: 'Computing each weight’s gradient separately would repeat the same products many times. Backprop shares them, so the full gradient costs about as much as one extra forward pass.',
      },
      {
        heading: 'Vanishing and exploding gradients',
        body: 'Gradients are products of many factors. If they are mostly below 1 the signal fades; above 1 it blows up. Good initialisation, ReLU, normalisation and residual connections keep it healthy.',
      },
    ],
    takeaways: [
      'Backprop is the chain rule applied systematically.',
      'Forward caches values; backward multiplies local gradients.',
      'Cost of the backward pass ≈ cost of the forward pass.',
    ],
    quiz: [
      {
        question: 'Where does the backward pass start?',
        options: [
          'At the inputs',
          'At the loss, with gradient 1',
          'At a random layer',
          'At the biases',
        ],
        answer: 1,
        explain: '∂L/∂L = 1 seeds the backward sweep.',
      },
      {
        question:
          'Why does sigmoid make deep nets prone to vanishing gradients?',
        options: [
          'It is not differentiable',
          'Its derivative is at most 0.25',
          'It outputs negative values',
          'It is too slow to compute',
        ],
        answer: 1,
        explain:
          'Multiplying many factors ≤ 0.25 shrinks the gradient exponentially with depth.',
      },
    ],
  },
  {
    id: 'descent',
    index: '05',
    title: 'Gradient Descent',
    kicker: 'rolling downhill, carefully',
    summary:
      'Training is a walk across a loss landscape. The learning rate decides whether you stroll, sprint, or fly off a cliff.',
    tint: '#6B21D6',
    pastel: palette.lilacSoft,
    minutes: 6,
    level: 'Core',
    simTitle: 'Roll the ball',
    simHint:
      'Pick a learning rate and press Play. Too small crawls, too big overshoots. Momentum can roll out of shallow dips.',
    formula: {
      label: 'Update rule',
      expr: 'w ← w − η · ∇L(w)',
      legend: [
        'η — learning rate (step size)',
        '∇L — slope of the loss',
        'minus — always step downhill',
      ],
    },
    sections: [
      {
        heading: 'Follow the slope',
        body: 'The gradient points uphill. Subtracting it — scaled by the learning rate η — moves the weights a little downhill. Repeat thousands of times.',
      },
      {
        heading: 'The learning rate is everything',
        body: 'Too small and training crawls or stalls in a shallow dip. Too large and each step overshoots the valley, bouncing or diverging. Schedules start large and decay.',
      },
      {
        heading: 'Momentum',
        body: 'Momentum keeps a running velocity: v ← βv + ∇L, w ← w − ηv. It smooths noisy steps and can carry the ball through small bumps and out of shallow local minima.',
      },
      {
        heading: 'Stochastic and Adam',
        body: 'Real training uses mini-batches (SGD), so the gradient is noisy. Adam adapts a per-parameter step size from running averages of the gradient and its square.',
      },
    ],
    takeaways: [
      'Update = weights minus learning rate × gradient.',
      'Learning rate too high → divergence; too low → stalling.',
      'Momentum helps escape shallow minima.',
    ],
    quiz: [
      {
        question: 'Your loss oscillates wildly and grows. Most likely fix?',
        options: [
          'Raise the learning rate',
          'Lower the learning rate',
          'Add more layers',
          'Remove the bias',
        ],
        answer: 1,
        explain:
          'Growing, oscillating loss is the signature of steps that overshoot the minimum.',
      },
      {
        question: 'What does momentum accumulate?',
        options: [
          'Losses',
          'A running velocity of gradients',
          'The weights’ squares',
          'Training data',
        ],
        answer: 1,
        explain:
          'v ← βv + ∇L: past gradients keep pushing in a consistent direction.',
      },
    ],
  },
  {
    id: 'playground',
    index: '06',
    title: 'Training Playground',
    kicker: 'watch a network learn, live',
    summary:
      'A real multilayer perceptron trains right here on your phone. Watch the decision boundary bend to fit spirals, rings and moons.',
    tint: '#1D1B2E',
    pastel: palette.lemonSoft,
    minutes: 10,
    level: 'Advanced',
    simTitle: 'Train a real network',
    simHint:
      'Pick a dataset and a hidden-layer width, then Train. The heat-map is the network’s live prediction everywhere in the plane.',
    formula: {
      label: 'Binary cross-entropy',
      expr: 'L = −[y log ŷ + (1 − y) log(1 − ŷ)]',
      legend: [
        'y — true label (0 or 1)',
        'ŷ — predicted probability',
        'confidently wrong ⇒ huge loss',
      ],
    },
    sections: [
      {
        heading: 'Capacity',
        body: 'More hidden units let the network draw more complex boundaries. Two units can only fold the plane a little; sixteen can trace a spiral.',
      },
      {
        heading: 'Under- and over-fitting',
        body: 'Too little capacity underfits: the boundary is too simple. Too much, with too little data, overfits: it memorises noise. Watch how wiggly the boundary gets at high widths.',
      },
      {
        heading: 'Reading the loss curve',
        body: 'Loss usually drops fast, then plateaus. Long plateaus followed by sudden drops are common — the network is reorganising its internal features.',
      },
    ],
    takeaways: [
      'Hidden width controls boundary complexity.',
      'Loss curves plateau, then drop as features form.',
      'Harder data (spiral) needs more capacity and time.',
    ],
    quiz: [
      {
        question: 'Which dataset is hardest for a network with 2 hidden units?',
        options: ['Linear', 'Circle', 'Spiral', 'They are equally hard'],
        answer: 2,
        explain:
          'Interleaved spirals need many folds of the plane — far more than two units provide.',
      },
      {
        question:
          'Training loss keeps falling but test accuracy drops. This is…',
        options: [
          'Underfitting',
          'Overfitting',
          'Vanishing gradients',
          'A bug in softmax',
        ],
        answer: 1,
        explain:
          'The model is memorising the training set at the expense of generalisation.',
      },
    ],
  },
  {
    id: 'convolution',
    index: '07',
    title: 'Convolutions',
    kicker: 'sliding windows that see',
    summary:
      'A small kernel slides across an image, computing a weighted sum at every position. Stack them and you get vision.',
    tint: '#0B6A86',
    pastel: palette.skySoft,
    minutes: 8,
    level: 'Advanced',
    simTitle: 'Slide the kernel',
    simHint:
      'Choose a kernel and press Play to sweep it across the image. Tap any output cell to see the window that produced it.',
    formula: {
      label: '2-D convolution',
      expr: 'y[i,j] = Σₘ Σₙ x[i+m, j+n] · k[m,n]',
      legend: [
        'x — input image',
        'k — small learned kernel',
        'y — feature map',
      ],
    },
    sections: [
      {
        heading: 'Weight sharing',
        body: 'The same 3×3 kernel is reused at every position, so a CNN needs far fewer parameters than a dense layer — and a cat in the corner is detected the same way as a cat in the centre.',
      },
      {
        heading: 'Kernels are feature detectors',
        body: 'An edge kernel responds to sudden brightness changes; a blur kernel averages neighbours. In a CNN, kernels are not hand-designed — they are learned by backprop.',
      },
      {
        heading: 'Going deeper',
        body: 'Stacking convolutions (with pooling or strides) grows the receptive field: early layers see edges, middle layers see textures and parts, late layers see objects.',
      },
    ],
    takeaways: [
      'One small kernel, reused everywhere.',
      'Kernels act as learned feature detectors.',
      'Depth grows the receptive field.',
    ],
    quiz: [
      {
        question:
          'A 10×10 image convolved with a 3×3 kernel (no padding, stride 1) gives…',
        options: ['10×10', '8×8', '7×7', '3×3'],
        answer: 1,
        explain: 'Output size = 10 − 3 + 1 = 8 in each dimension.',
      },
      {
        question: 'The main benefit of weight sharing is…',
        options: [
          'Fewer parameters and translation equivariance',
          'Faster softmax',
          'No need for training',
          'Bigger images',
        ],
        answer: 0,
        explain:
          'The same detector works everywhere, with a fraction of the parameters.',
      },
    ],
  },
  {
    id: 'attention',
    index: '08',
    title: 'Attention',
    kicker: 'every token looks at every other',
    summary:
      'Transformers let each word decide which other words matter to it, weighting them with a softmax over similarity scores.',
    tint: '#A3155F',
    pastel: '#FFE1EE',
    minutes: 9,
    level: 'Advanced',
    simTitle: 'Who is “it”?',
    simHint:
      'Tap a word to see where it attends. Lower the temperature to sharpen the softmax; raise it to spread attention out.',
    formula: {
      label: 'Scaled dot-product attention',
      expr: 'Attn(Q,K,V) = softmax(QKᵀ / √d) · V',
      legend: [
        'Q — what I am looking for',
        'K — what I contain',
        'V — what I pass on',
      ],
    },
    sections: [
      {
        heading: 'Queries, keys and values',
        body: 'Each token is projected into a query, a key and a value. A token’s query is compared with every key; the scores say how relevant each other token is.',
      },
      {
        heading: 'Softmax picks the focus',
        body: 'Scores are scaled by √d and passed through softmax, producing weights that sum to 1. The output is the weighted mix of values — a context-aware representation of the token.',
      },
      {
        heading: 'Many heads, many relations',
        body: 'Multi-head attention runs several attention patterns in parallel: one head may track grammar, another coreference (“it” → “cat”), another position.',
      },
      {
        heading: 'Why it scaled',
        body: 'Unlike RNNs, attention looks at all positions in parallel, which suits GPUs and lets models learn long-range dependencies directly.',
      },
    ],
    takeaways: [
      'Attention = softmax(similarity) × values.',
      'Temperature / scaling controls how peaked focus is.',
      'Multiple heads learn different relationships.',
    ],
    quiz: [
      {
        question: 'Why divide QKᵀ by √d?',
        options: [
          'To make it faster',
          'To keep dot products from growing with dimension and saturating softmax',
          'To normalise the values',
          'To remove the bias',
        ],
        answer: 1,
        explain:
          'Large dot products push softmax into near one-hot regions with tiny gradients.',
      },
      {
        question: 'Attention weights for a single query…',
        options: ['Sum to 1', 'Are all equal', 'Are binary', 'Can be negative'],
        answer: 0,
        explain:
          'They come from a softmax, so they form a probability distribution.',
      },
    ],
  },
];

export const topicById = (id: TopicId) => TOPICS.find(t => t.id === id)!;
