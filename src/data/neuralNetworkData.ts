export interface NNConceptCard {
  id: string;
  term: string;
  english: string;
  badge: string;
  summary: string;
  detail: string;
  examPoint: string;
  accent: 'blue' | 'indigo' | 'violet' | 'emerald' | 'amber' | 'rose' | 'cyan' | 'teal';
}

export interface NNSpeedQuizItem {
  id: string;
  question: string;
  hint: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export const NN_CONCEPT_CARDS: NNConceptCard[] = [
  {
    id: 'ann',
    term: '인공신경망 (ANN)',
    english: 'Artificial Neural Network',
    badge: '전체 구조',
    summary: '사람의 뇌 속 뉴런(신경세포)들이 연결되어 신호를 주고받는 원리를 모방한 인공지능 모델입니다.',
    detail:
      '수많은 인공 뉴런(노드)이 층(Layer)을 이루어 연결되어 있으며, 데이터를 받아 가중치를 계산하고 활성화 함수를 거쳐 결과를 예측하거나 분류합니다.',
    examPoint: '뇌의 뉴런(신경세포) 연결 구조를 본떠 만든 모델 = 인공신경망(ANN)',
    accent: 'blue',
  },
  {
    id: 'perceptron',
    term: '퍼셉트론',
    english: 'Perceptron',
    badge: '기본 단위',
    summary: '인공신경망을 이루는 가장 기본이 되는 단일 인공 뉴런 모델입니다.',
    detail:
      '여러 개의 입력 신호를 받아 각각의 중요도인 가중치(Weight)를 곱해 모두 더한 다음, 활성화 함수를 통과시켜 하나의 출력값을 내보냅니다. 은닉층이 없는 단일 층 구조는 단층 퍼셉트론이라고 합니다.',
    examPoint: '입력 × 가중치의 합 → 활성화 함수 → 출력으로 동작하는 신경망의 최소 단위',
    accent: 'indigo',
  },
  {
    id: 'input-layer',
    term: '입력층',
    english: 'Input Layer',
    badge: '층 구조 ①',
    summary: '외부의 원시 데이터(특징)를 신경망 안으로 가장 먼저 받아들이는 층입니다.',
    detail:
      '예를 들어 손글씨 숫자 이미지의 픽셀 값, 학생의 시험 점수와 공부 시간 등 문제 해결에 필요한 입력 데이터를 받아 다음 층으로 전달하는 역할을 합니다. 별도의 복잡한 계산 없이 데이터를 전달합니다.',
    examPoint: '데이터가 신경망에 최초로 들어오는 입구 역할',
    accent: 'emerald',
  },
  {
    id: 'weight',
    term: '가중치',
    english: 'Weight',
    badge: '핵심 연산 요소',
    summary: '각 입력 신호가 결과 판단에 얼마나 중요한지를 나타내는 곱셈 비율(수치)입니다.',
    detail:
      '신호의 영향력을 조절하는 값으로, 중요한 입력에는 큰 가중치가, 덜 중요한 입력에는 작은 가중치가 부여됩니다. 신경망이 "학습한다"는 것은 정답과의 오차를 줄이도록 이 가중치 값을 반복적으로 조절(업데이트)하는 과정입니다.',
    examPoint: '각 입력에 곱해지는 중요도 값이며, 학습을 통해 계속 수정·최적화됨',
    accent: 'amber',
  },
  {
    id: 'hidden-layer',
    term: '은닉층',
    english: 'Hidden Layer',
    badge: '층 구조 ②',
    summary: '입력층과 출력층 사이에서 데이터의 특징과 패턴을 추출·가공하는 중간층입니다.',
    detail:
      '외부에서 입력값과 최종 출력값은 직접 보이지만, 중간 계산 과정은 외부에 드러나지 않아 "은닉층(숨겨진 층)"이라고 부릅니다. 은닉층이 많을수록 선, 면, 형태 등 더 복잡하고 추상적인 패턴을 학습할 수 있습니다.',
    examPoint: '입력층과 출력층 사이에 위치해 핵심 특징을 추출하는 중간 처리층',
    accent: 'violet',
  },
  {
    id: 'output-layer',
    term: '출력층',
    english: 'Output Layer',
    badge: '층 구조 ③',
    summary: '신경망의 최종 계산 결과(예측값 또는 분류 결과)를 외부로 내보내는 마지막 층입니다.',
    detail:
      '스팸/정상 메일 판별, 강아지/고양이 확률, 내일의 기온 예측 수치 등 사용자가 최종적으로 얻고자 하는 답이 출력층을 통해 나옵니다.',
    examPoint: '신경망이 연산을 마친 뒤 최종 판정/예측 값을 출력하는 출구 역할',
    accent: 'rose',
  },
  {
    id: 'activation',
    term: '활성화 함수',
    english: 'Activation Function',
    badge: '신호 결정',
    summary: '입력 신호와 가중치를 곱해 더한 값(가중합)을 받아 다음 층으로 신호를 전달할지, 얼마나 강하게 보낼지 결정하는 함수입니다.',
    detail:
      '단순한 직선 계산(선형 결합)만으로는 복잡한 곡선·패턴 문제를 풀 수 없기 때문에, 기준치(임계값)를 넘으면 신호를 통과시키거나 비선형적으로 변환해 출력합니다. (예: 계단 함수, 시그모이드 함수, ReLU 함수)',
    examPoint: '가중합을 받아 출력(신호 전달 여부 및 크기)을 결정하는 함수',
    accent: 'cyan',
  },
  {
    id: 'mlp-dnn-dl',
    term: '다층 퍼셉트론(MLP) · 심층 신경망(DNN) · 딥러닝',
    english: 'MLP · DNN · Deep Learning',
    badge: '확장과 딥러닝',
    summary: '은닉층을 1개 이상 쌓은 다층 퍼셉트론(MLP)에서 은닉층을 여러 층 깊게 쌓으면 심층 신경망(DNN)이 되며, 이를 이용한 학습이 딥러닝입니다.',
    detail:
      '① 다층 퍼셉트론(MLP): 입력층과 출력층 사이에 은닉층을 1개 이상 추가한 신경망\n② 심층 신경망(DNN): 은닉층이 여러 개(2개 이상) 깊게 구성된 다층 신경망\n③ 딥러닝(Deep Learning): 심층 신경망을 활용해 방대한 데이터에서 스스로 특징을 추출하고 학습하는 기계학습의 한 분야',
    examPoint: '단층 퍼셉트론 → 은닉층 추가(다층 퍼셉트론, MLP) → 깊은 은닉층(심층 신경망, DNN) → 학습 방법(딥러닝)',
    accent: 'teal',
  },
  {
    id: 'relu-vs-sigmoid',
    term: '텐서플로 플레이그라운드: ReLU vs Sigmoid',
    english: 'TensorFlow Playground Activation Functions',
    badge: '활성화 함수 비교',
    summary: '텐서플로 플레이그라운드에서 실험해 보는 ReLU와 Sigmoid는 들어온 숫자를 바깥으로 내보내는 방식이 완전히 다릅니다.',
    detail:
      '• Sigmoid(시그모이드): 어떤 숫자든 0과 1 사이의 부드러운 S자 값(확률)으로 바꿉니다. "맞다/아니다"를 고르는 출력층에 쓰지만, 층이 깊어지면 신호가 너무 작아져 학습이 더뎌지는 기울기 소실 문제가 생깁니다.\n• ReLU(렐루): 0 이하의 마이너스(-)는 0으로 깔끔하게 자르고, 0보다 큰 플러스(+)는 그대로 통과시킵니다. 계산이 빠르고 신호가 사라지지 않아 딥러닝 은닉층에서 가장 많이 씁니다.',
    examPoint: 'Sigmoid = 0~1 사이 S자 출력(기울기 소실 주의) / ReLU = 음수는 0, 양수는 그대로(딥러닝 은닉층 표준)',
    accent: 'cyan',
  },
  {
    id: 'dl-applications',
    term: '딥러닝의 4대 활용 분야',
    english: 'CV · NLP · Speech · Generation',
    badge: '딥러닝 활용',
    summary: '딥러닝은 컴퓨터의 눈(컴퓨터 비전), 글 이해(자연어 처리), 귀(음성 인식), 창작(생성) 4가지 분야에 쓰입니다.',
    detail:
      '① 컴퓨터 비전(Computer Vision): 사진·영상 속 물체나 얼굴을 알아보고 자율주행 자동차의 눈 역할을 하는 분야\n② 자연어 처리(NLP): 사람이 쓰는 말과 글을 이해해 외국어 번역, 글 요약, AI 챗봇에 쓰는 분야\n③ 음성 인식(Speech Recognition): 사람 목소리를 듣고 글자로 받아 적거나 AI 비서가 알아듣게 하는 분야\n④ 생성(Generation): 배운 내용을 바탕으로 새로운 그림, 글, 음악, 영상을 직접 만들어내는 분야',
    examPoint: '딥러닝 4대 활용 분야 = 컴퓨터 비전 · 자연어 처리 · 음성 인식 · 생성',
    accent: 'violet',
  },
  {
    id: 'ml-vs-dl',
    term: '머신러닝(기계학습)과 딥러닝의 핵심 차이',
    english: 'Machine Learning vs Deep Learning',
    badge: '필수 비교',
    summary: '머신러닝은 사람이 중요한 특징(힌트)을 먼저 골라줘야 하지만, 딥러닝은 깊은 신경망이 데이터에서 특징까지 스스로 찾아냅니다.',
    detail:
      '• 특징 추출: 머신러닝은 사람이 직접 "귀 모양, 수염 길이" 같은 특징을 정해줘야 하고, 딥러닝은 컴퓨터가 스스로 특징을 찾아냅니다.\n• 데이터 양 & 성능: 머신러닝은 적은 데이터·일반 PC에서도 잘 돌아가지만, 딥러닝은 아주 많은 데이터와 고성능 GPU가 필요합니다.\n• 결과 이해(해석): 머신러닝은 왜 그런 답이 나왔는지 비교적 이해하기 쉽지만, 딥러닝은 은닉층이 너무 깊어 과정을 설명하기 어렵습니다(블랙박스).',
    examPoint: '사람이 특징 직접 지정 + 적은 데이터 = 머신러닝 / AI가 특징 자동 추출 + 대용량 데이터 = 딥러닝',
    accent: 'indigo',
  },
];

export const NN_SPEED_QUIZ_LIST: NNSpeedQuizItem[] = [
  {
    id: 'nn-sq-1',
    question: '사람의 뇌 속 뉴런(신경세포)이 서로 연결되어 정보를 처리하는 구조를 모방해 만든 인공지능 모델의 전체 명칭은?',
    hint: '줄여서 ANN(Artificial Neural Network)이라고 부릅니다.',
    options: ['인공신경망 (ANN)', '활성화 함수', '연관 규칙', '선형 회귀'],
    correctAnswer: '인공신경망 (ANN)',
    explanation: '인공신경망(ANN)은 생물학적 뇌의 뉴런과 시냅스 연결 구조를 수학적·전산적으로 본떠 만든 모델입니다.',
  },
  {
    id: 'nn-sq-2',
    question: '인공신경망을 구성하는 가장 기본 단위로, 여러 입력에 가중치를 곱해 더한 뒤 활성화 함수를 거쳐 출력을 내보내는 모델은?',
    hint: '인공 뉴런 1개의 기본 구조입니다.',
    options: ['퍼셉트론 (Perceptron)', '불용어 (Stopword)', 'k-평균 (K-Means)', '토큰화 (Tokenization)'],
    correctAnswer: '퍼셉트론 (Perceptron)',
    explanation: '퍼셉트론은 다수의 입력 신호를 받아 가중합과 활성화 함수를 통해 하나의 신호를 출력하는 인공신경망의 가장 기본 단위입니다.',
  },
  {
    id: 'nn-sq-3',
    question: '퍼셉트론에서 각 입력 신호가 최종 결과에 미치는 "중요도"를 나타내며, 학습 과정에서 오차를 줄이도록 계속 값이 수정되는 요소는?',
    hint: '입력값에 곱해지는 비율 값입니다.',
    options: ['입력층', '가중치 (Weight)', '출력층', '은닉층'],
    correctAnswer: '가중치 (Weight)',
    explanation: '가중치(Weight)는 각 입력의 영향력(중요도)을 조절하는 수치로, 인공신경망이 데이터를 학습할 때 이 가중치 값이 계속 업데이트됩니다.',
  },
  {
    id: 'nn-sq-4',
    question: '외부의 원시 데이터(예: 이미지의 픽셀값, 공부 시간, 키/몸무게 등)를 인공신경망으로 가장 먼저 받아들이는 층은?',
    hint: '데이터가 들어오는 첫 번째 층입니다.',
    options: ['입력층 (Input Layer)', '은닉층 (Hidden Layer)', '출력층 (Output Layer)', '활성화 함수'],
    correctAnswer: '입력층 (Input Layer)',
    explanation: '입력층은 외부 데이터를 받아 신경망 내부로 전달하는 첫 번째 층입니다.',
  },
  {
    id: 'nn-sq-5',
    question: '입력층과 출력층 사이에 위치하며, 외부에서는 직접 보이지 않지만 데이터의 핵심 특징과 복잡한 패턴을 추출·처리하는 중간층은?',
    hint: '숨겨져 있는 중간 층이라는 뜻입니다.',
    options: ['입력층 (Input Layer)', '은닉층 (Hidden Layer)', '출력층 (Output Layer)', '가중치 (Weight)'],
    correctAnswer: '은닉층 (Hidden Layer)',
    explanation: '은닉층(Hidden Layer)은 입력층과 출력층 사이에서 데이터의 특징을 추출하고 변환하는 중간층입니다.',
  },
  {
    id: 'nn-sq-6',
    question: '인공신경망의 마지막에 위치하여, 모든 계산을 거친 최종 예측값이나 분류 결과를 외부로 내보내는 층은?',
    hint: '최종 답이 나오는 마지막 층입니다.',
    options: ['입력층 (Input Layer)', '은닉층 (Hidden Layer)', '출력층 (Output Layer)', '단층 퍼셉트론'],
    correctAnswer: '출력층 (Output Layer)',
    explanation: '출력층(Output Layer)은 신경망이 내린 최종 결론(분류 확률, 예측 수치 등)을 내보내는 마지막 층입니다.',
  },
  {
    id: 'nn-sq-7',
    question: '가중치가 곱해진 입력 신호들의 합을 받아, 다음 층으로 신호를 보낼지 말지 또는 얼마나 출력할지 결정하는 함수는?',
    hint: '뉴런을 활성화할지 결정하는 함수입니다.',
    options: ['활성화 함수', '출력층', '은닉층', 'kNN 함수'],
    correctAnswer: '활성화 함수',
    explanation: '활성화 함수(Activation Function)는 가중합 결과를 변환하여 다음 뉴런으로 전달할 출력 신호를 결정합니다.',
  },
  {
    id: 'nn-sq-8',
    question: '단층 퍼셉트론의 한계를 극복하기 위해 입력층과 출력층 사이에 "은닉층을 1개 이상" 추가해 여러 층으로 연결한 신경망 구조는?',
    hint: '층이 여러 개인 퍼셉트론(MLP)입니다.',
    options: ['단층 퍼셉트론', '다층 퍼셉트론 (MLP)', '불용어 처리기', '의사결정나무'],
    correctAnswer: '다층 퍼셉트론 (MLP)',
    explanation: '다층 퍼셉트론(MLP, Multi-Layer Perceptron)은 입력층과 출력층 사이에 은닉층을 추가해 복잡한 비선형 문제도 해결할 수 있습니다.',
  },
  {
    id: 'nn-sq-9',
    question: '다층 퍼셉트론에서 "은닉층을 여러 개(2개 이상) 깊게" 쌓아 올려 더욱 정교하고 추상적인 특징까지 학습할 수 있게 만든 인공신경망은?',
    hint: '깊은(Deep) 신경망(DNN)입니다.',
    options: ['단층 퍼셉트론', '심층 신경망 (DNN)', '장바구니 분석', '순서도'],
    correctAnswer: '심층 신경망 (DNN)',
    explanation: '심층 신경망(DNN, Deep Neural Network)은 입력층과 출력층 사이에 여러 개의 은닉층을 깊게 쌓은 인공신경망입니다.',
  },
  {
    id: 'nn-sq-10',
    question: '심층 신경망(DNN) 등 여러 층의 인공신경망을 이용해 방대한 데이터로부터 기계가 스스로 핵심 특징을 찾아내며 학습하는 기술 분야는?',
    hint: '기계학습의 하위 분야이자 깊은 학습을 뜻합니다.',
    options: ['딥러닝 (Deep Learning)', '토큰화 (Tokenization)', '연관 규칙 (Association Rule)', '규칙 기반 코딩'],
    correctAnswer: '딥러닝 (Deep Learning)',
    explanation: '딥러닝(Deep Learning)은 심층 신경망을 기반으로 데이터 속 복잡한 패턴과 특징을 스스로 추출하여 학습하는 기계학습의 한 분야입니다.',
  },
  {
    id: 'nn-sq-11',
    question: '텐서플로 플레이그라운드에서 실험할 때 입력이 0 이하이면 0을, 0보다 크면 입력값 그대로를 출력해 딥러닝 은닉층에서 가장 많이 쓰이는 활성화 함수는?',
    hint: 'Sigmoid의 기울기 소실 단점을 개선한 함수입니다.',
    options: ['ReLU (렐루)', 'Sigmoid (시그모이드)', '계단 함수', 'k-평균'],
    correctAnswer: 'ReLU (렐루)',
    explanation: 'ReLU는 음수는 0으로 차단하고 양수는 그대로 통과시켜 계산이 빠르고 깊은 신경망에서도 기울기 소실 문제를 크게 줄여 줍니다.',
  },
  {
    id: 'nn-sq-12',
    question: '출력을 항상 0과 1 사이의 S자 곡선(확률) 값으로 변환하며, 은닉층이 깊어질수록 기울기 소실 문제가 발생할 수 있는 활성화 함수는?',
    hint: '이진 분류의 출력층에서 확률을 나타낼 때 자주 사용합니다.',
    options: ['Sigmoid (시그모이드)', 'ReLU (렐루)', '토큰화', '군집화'],
    correctAnswer: 'Sigmoid (시그모이드)',
    explanation: 'Sigmoid 함수는 모든 실수를 0~1 사이 값으로 압축하는 S자 곡선 함수입니다.',
  },
  {
    id: 'nn-sq-13',
    question: '딥러닝의 주요 활용 분야 중 사진·영상 속 물체나 얼굴을 인식하고 자율주행 자동차의 눈 역할을 하는 분야는?',
    hint: '시각(Vision) 데이터를 다루는 분야입니다.',
    options: ['컴퓨터 비전 (Computer Vision)', '음성 인식', '자연어 처리', '연관 규칙'],
    correctAnswer: '컴퓨터 비전 (Computer Vision)',
    explanation: '컴퓨터 비전은 이미지나 동영상에서 객체를 탐지·분류하고 장면을 이해하는 딥러닝 핵심 활용 분야입니다.',
  },
  {
    id: 'nn-sq-14',
    question: '일반적인 머신러닝(기계학습)과 딥러닝의 가장 큰 차이로 옳은 것은?',
    hint: '데이터 속 중요한 "특징(힌트)"을 누가 뽑아내는지 생각해 보세요.',
    options: [
      '머신러닝은 사람이 특징을 직접 골라주지만, 딥러닝은 신경망이 스스로 특징을 찾아낸다.',
      '머신러닝은 은닉층이 100개 이상이어야만 실행할 수 있다.',
      '딥러닝은 데이터가 아주 적을 때만 쓰고, 머신러닝은 사진·영상만 다룬다.',
      '딥러닝은 퍼셉트론이나 신경망을 전혀 사용하지 않는다.',
    ],
    correctAnswer: '머신러닝은 사람이 특징을 직접 골라주지만, 딥러닝은 신경망이 스스로 특징을 찾아낸다.',
    explanation: '머신러닝은 사람이 데이터 특징을 먼저 뽑아줘야 하는 반면, 딥러닝은 여러 은닉층이 특징 추출부터 학습까지 자동으로 해냅니다.',
  },
];
