# Frameworks và công cụ ở đầu chương

Đã thêm bản đồ công cụ ở **69 điểm mở đầu**, phủ **Chương 1–11 và toàn bộ 62 nhóm điều hướng**. Danh mục có **118 projects**, mỗi nơi chọn **6–24 mục** theo chủ đề; 3–4 lựa chọn hiển thị ngay, các lựa chọn còn lại nằm trong phần mở rộng theo vai trò.

Các điểm bắt đầu ưu tiên ecosystem quen thuộc: NumPy/SciPy/PyTorch cho toán và DL; Transformers/TRL/LLaMA-Factory/Axolotl/Unsloth cho fine-tuning; verl/OpenRLHF/slime cho LLM RL; vLLM/SGLang cho serving/rollout; Harbor/Inspect AI cho agent evaluation. Đây là lựa chọn biên tập theo độ liên quan và hệ sinh thái, không phải bảng xếp hạng số người dùng hoặc production adoption.

Mỗi mục có link repository chính thức, nhãn vai trò và mô tả cách liên hệ với chương. Trainer, runtime, environment, evaluator, SDK/platform và mã tham chiếu nghiên cứu được ghi rõ; một stack được liệt kê không có nghĩa nó cung cấp nguyên bản mọi objective OPD/MOPD/RLCR trong khóa học.

Harbor được gắn đúng framework agent của nhóm Terminal-Bench. Các case study không gán framework tham khảo thành training stack nội bộ của tác giả. Diffusers được tách khỏi các repo diffusion-LM tham chiếu. Tinker Cookbook được ghi rõ dùng training service. hmmlearn có limited-maintenance notice; TorchForge có development-paused notice và dẫn hướng TorchTitan theo README hiện tại.

## Chương 1–11

| Chương | Bài mở đầu | Bắt đầu tìm hiểu từ | Tổng lựa chọn |
|---|---|---|---|
| 1 | `foundations` | PyTorch, Transformers, TRL | 13 |
| 2 | `grpo` | verl, TRL, OpenRLHF, slime | 20 |
| 3 | `opd` | TRL, verl, slime | 14 |
| 4 | `kl` | PyTorch, JAX, Transformers | 11 |
| 5 | `icepop` | verl, vLLM, SGLang | 13 |
| 6 | `mopd` | PyTorch, Transformers, verl | 18 |
| 7 | `mimo` | Transformers, verl, vLLM, SGLang | 16 |
| 8 | `nemotron` | NeMo RL, verl, Megatron-LM | 14 |
| 9 | `deepseek` | Megatron-LM, DeepSpeed, verl | 15 |
| 10 | `kimi` | verl, slime, SGLang, vLLM | 16 |
| 11 | `summary` | Transformers, verl, Harbor, LM Evaluation Harness | 20 |

## Danh mục đầy đủ

Link chính thức và vai trò dưới đây cũng xuất hiện trong các phần phù hợp của website.

| Framework / công cụ | Vai trò | Liên hệ với nội dung học |
|---|---|---|
| [Accelerate](https://github.com/huggingface/accelerate) | Distributed launcher | Đưa training loops lên các distributed configurations trong hệ Hugging Face. |
| [Anki](https://github.com/ankitects/anki) | Ôn tập | Flashcards và spaced review; tự viết câu hỏi về assumptions, equations và failure modes. |
| [AReaL](https://github.com/areal-project/AReaL) | LLM RL trainer · Chuyên biệt | Asynchronous RL training; đọc staleness, rollout scheduling và trainer interfaces. |
| [Argilla](https://github.com/argilla-io/argilla) | Data annotation | Curate/review datasets và feedback; useful cho preference/reward-data workflows. |
| [ART](https://github.com/OpenPipe/ART) | Agent RL toolkit · Chuyên biệt | Tooling huấn luyện agents từ task rewards và trajectories; khác với một agent application framework. |
| [ArviZ](https://github.com/arviz-devs/arviz) | Bayesian diagnostics · Chuyên biệt | Summaries và diagnostics cho posterior samples; bổ trợ PyMC, không phải LLM trainer. |
| [Axolotl](https://github.com/axolotl-ai-cloud/axolotl) | Fine-tuning toolkit | Config-driven training/fine-tuning; hữu ích để lần từ YAML tới data collator và trainer. |
| [bitsandbytes](https://github.com/bitsandbytes-foundation/bitsandbytes) | Quantization & optimizer | Quantized layers và memory-oriented optimizer tooling; đọc tradeoffs khi dùng QLoRA. |
| [BrowserGym](https://github.com/ServiceNow/BrowserGym) | Browser environments · Chuyên biệt | Environments/interfaces cho web agents; đo tasks có browser state và tool actions. |
| [CatBoost](https://github.com/catboost/catboost) | Gradient boosting | Gradient boosting với công cụ xử lý categorical features; đối chiếu tabular baselines. |
| [CleanRL](https://github.com/vwxyzjn/cleanrl) | RL tham chiếu | Single-file implementations để lần từng bước rollout, advantages, loss và optimizer update. |
| [CrewAI](https://github.com/crewAIInc/crewAI) | Agent orchestration | Tổ chức agents theo roles/workflows; cần evaluation riêng cho task outcomes. |
| [d3rlpy](https://github.com/takuseno/d3rlpy) | Offline RL library | Offline/online deep-RL algorithms để khảo sát dataset coverage và policy evaluation. |
| [Datasets](https://github.com/huggingface/datasets) | Data library | Dataset loading, transformations và streaming; xây data manifests/splits trước training. |
| [DataTrove](https://github.com/huggingface/datatrove) | Data processing | Pipeline xử lý, lọc và deduplicate dữ liệu văn bản cho language-model training. |
| [DeepSpeed](https://github.com/deepspeedai/DeepSpeed) | Distributed training | ZeRO và hạ tầng tối ưu bộ nhớ/training; không thay loss, masks hay evaluation contract. |
| [Diffusers](https://github.com/huggingface/diffusers) | Diffusion models | Thư viện diffusion rộng; các image pipelines không tự là masked-diffusion LLM trainers. |
| [Distilabel](https://github.com/argilla-io/distilabel) | Synthetic data pipelines | Tổ chức generation/curation pipelines cho synthetic data; không phải tự thân OPD trainer. |
| [Dream reference](https://github.com/DreamLM/Dream) | Diffusion LM reference · Mã tham chiếu | Code/model usage cho Dream diffusion language models; đối chiếu decoding schedules. |
| [DreamerV3](https://github.com/danijar/dreamerv3) | World-model reference · Mã tham chiếu | Mã nghiên cứu world-model RL; đọc learned dynamics, imagination và actor/value learning. |
| [DSPy](https://github.com/stanfordnlp/dspy) | LM program optimization | Khai báo/tối ưu LM programs; phân biệt program/prompt optimization với weight training. |
| [EvalPlus](https://github.com/evalplus/evalplus) | Code evaluation | Code-generation evaluation với test suites; passing tests không chứng minh mọi input đều đúng. |
| [Faiss](https://github.com/facebookresearch/faiss) | Vector search | Similarity search và clustering trên dense vectors; nối embedding geometry tới retrieval. |
| [FlashAttention](https://github.com/Dao-AILab/flash-attention) | Attention kernels | Exact attention kernels với memory-traffic optimizations; khác việc đổi attention objective. |
| [FlashInfer](https://github.com/flashinfer-ai/flashinfer) | Inference kernels · Chuyên biệt | Attention/sampling kernels cho LLM inference; đọc execution geometry và KV layouts. |
| [Guidance](https://github.com/guidance-ai/guidance) | Structured generation | Control và constrained generation interfaces; nối output format với decoding constraints. |
| [Gymnasium](https://github.com/Farama-Foundation/Gymnasium) | Environment API | Chuẩn env/step/reset để học state, action, reward, termination và truncation. |
| [HALOs / KTO reference](https://github.com/ContextualAI/HALOs) | Preference reference · Mã tham chiếu | Mã tham chiếu KTO/HALOs; dùng để đọc objective và dữ liệu desirable/undesirable. |
| [Harbor](https://github.com/harbor-framework/harbor) | Agent environments & eval | Chạy agents trên benchmark/environment tasks, xây tasks và tạo rollouts cho RL. Harbor ở đây là framework agent từ nhóm Terminal-Bench, không phải Harbor container registry. |
| [HELMET](https://github.com/princeton-nlp/HELMET) | Long-context evaluation · Mã tham chiếu | Evaluation code/tasks cho long-context models theo nhiều use cases. |
| [hmmlearn](https://github.com/hmmlearn/hmmlearn) | ML cổ điển · Mã tham chiếu | HMM fitting/inference để nối EM, forward–backward và Viterbi với code. README ghi limited-maintenance mode; phù hợp đọc/đối chiếu HMM implementation. |
| [Hydra](https://github.com/hydra-ecosystem/hydra) | Configuration | Quản lý configs và experiment variants; ghi resolved config của run. |
| [Inspect AI](https://github.com/UKGovernmentBEIS/inspect_ai) | Agent/model evaluation | Eval tasks, solvers, tools và scorers; đo agent/model behavior theo protocol. |
| [Isaac Lab](https://github.com/isaac-sim/IsaacLab) | Robot learning · Chuyên biệt | Robot-learning framework với nhiều physics/rendering backends, gồm Isaac Sim; khác toy RL environments. |
| [JAX](https://github.com/jax-ml/jax) | Autodiff & biên dịch | Functional numerical computing, grad/vmap/jit; đối chiếu derivatives và training loops. |
| [JupyterLab](https://github.com/jupyterlab/jupyterlab) | Notebook | Ghi predictions, chạy toy examples và lưu giải thích cùng kết quả quan sát. |
| [Label Studio](https://github.com/HumanSignal/label-studio) | Annotation | Thu thập và review labels theo rubric; tool không tự tạo ground truth. |
| [LangChain](https://github.com/langchain-ai/langchain) | Agent framework | Model/tool integrations và agent-building components; đi cùng LangGraph khi cần orchestration rõ. |
| [LangGraph](https://github.com/langchain-ai/langgraph) | Agent orchestration | Stateful agent/tool workflows; agent orchestration khác policy-gradient trainer. |
| [LightEval](https://github.com/huggingface/lighteval) | LLM evaluation | Evaluation pipelines trong hệ Hugging Face; giữ task, metric và generation settings. |
| [LightGBM](https://github.com/lightgbm-org/LightGBM) | Gradient boosting | Một lựa chọn tree-boosting khác cho dữ liệu bảng và các baseline thực nghiệm. |
| [LLaDA reference](https://github.com/ML-GSAI/LLaDA) | Diffusion LM reference · Mã tham chiếu | Code/model usage cho LLaDA; đối chiếu masked-token generation và evaluation. |
| [LLaMA-Factory](https://github.com/hiyouga/LlamaFactory) | Fine-tuning toolkit | Config/UI cho nhiều fine-tuning workflows; đọc rõ template, masks và method của recipe. |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) | Local inference | Inference models GGUF trên nhiều backends; khảo sát quantization và local deployment. |
| [LlamaIndex](https://github.com/run-llama/llama_index) | Agent & data framework | Xây ứng dụng/agents quanh documents và retrieval; khác với mid-training thay model weights. |
| [LM Evaluation Harness](https://github.com/EleutherAI/lm-evaluation-harness) | LLM evaluation | Task-based evaluation harness cho language models; chốt model/template/scoring configuration. |
| [LMDeploy](https://github.com/InternLM/lmdeploy) | Inference & serving | LLM serving/deployment toolkit; thêm một implementation để đối chiếu throughput và memory. |
| [ManiSkill](https://github.com/mani-skill/ManiSkill) | Robot simulation · Chuyên biệt | Manipulation tasks và simulation tooling để học embodied policy evaluation. |
| [Matplotlib](https://github.com/matplotlib/matplotlib) | Trực quan hóa | Vẽ loss curves, distributions, gradients và compute/quality frontiers. |
| [MDLM reference](https://github.com/kuleshov-group/mdlm) | Diffusion LM reference · Mã tham chiếu | Mã nghiên cứu masked diffusion language modeling; đọc corruption/loss/sampling contracts. |
| [Megatron Bridge](https://github.com/NVIDIA-NeMo/Megatron-Bridge) | Training & conversion · Chuyên biệt | Recipes/training interfaces quanh Megatron và chuyển đổi checkpoints với Hugging Face. |
| [Megatron-LM](https://github.com/NVIDIA/Megatron-LM) | Distributed training | Đọc tensor/pipeline/expert parallelism và training models lớn trong hệ Megatron. |
| [MergeKit](https://github.com/arcee-ai/mergekit) | Model merging · Chuyên biệt | Tools trộn pretrained model weights; weight merging khác multi-teacher distillation. |
| [Miles](https://github.com/radixark/miles) | LLM RL trainer · Chuyên biệt | Framework RL cho LLM phát triển từ slime; đối chiếu cách tổ chức rollout/training. |
| [Minari](https://github.com/Farama-Foundation/Minari) | Offline RL data | Dataset collection/storage cho offline RL; giữ environment và data provenance. |
| [mini-swe-agent](https://github.com/SWE-agent/mini-swe-agent) | Agent reference | Agent implementation gọn để đọc loop, tool calls và stopping behavior. |
| [MiniGrid](https://github.com/Farama-Foundation/Minigrid) | Environment suite | Gridworld tasks nhỏ để học exploration, partial observability và memory. |
| [MLflow](https://github.com/mlflow/mlflow) | Experiment tracking | Lưu runs, params, metrics và artifacts; giữ checkpoint/data/eval lineage. |
| [MS-SWIFT](https://github.com/modelscope/ms-swift) | Fine-tuning toolkit | Toolkit cho continued pretraining, SFT và post-training; đọc model/template/method configuration. |
| [MuJoCo](https://github.com/google-deepmind/mujoco) | Physics simulator | Continuous-control simulator; nối actions/rewards tới dynamics và time-step assumptions. |
| [Nanotron](https://github.com/huggingface/nanotron) | Pretraining research · Chuyên biệt | Đọc một distributed pretraining stack và các data/compute recipes trong hệ Hugging Face. |
| [NeMo Curator](https://github.com/NVIDIA-NeMo/Curator) | Data processing · Chuyên biệt | Data curation ở quy mô lớn; lọc, dedup và chuẩn bị training corpora. |
| [NeMo RL](https://github.com/NVIDIA-NeMo/RL) | LLM RL trainer · Chuyên biệt | Modular distributed RL post-training trong hệ NVIDIA NeMo. |
| [NumPy](https://github.com/numpy/numpy) | Mảng & đại số | Vector hóa, broadcasting, linear algebra và các ví dụ tính tay có thể kiểm độc lập. |
| [OpenAI Agents SDK](https://github.com/openai/openai-agents-python) | Agent SDK | Agents, tools và multi-agent workflows; SDK application layer, không phải RL weight trainer. |
| [OpenCompass](https://github.com/open-compass/opencompass) | LLM evaluation | Framework đánh giá models trên nhiều tasks; không so scores khác prompt/protocol tùy ý. |
| [OpenEnv](https://github.com/openenv/OpenEnv) | RL environment interface · Chuyên biệt | Environment interfaces cho RL post-training; nối agent actions, observations và rewards. |
| [OpenHands](https://github.com/OpenHands/OpenHands) | Agent runtime | Software agents và runtime để làm task/evaluation; có thể làm agent dưới một harness. |
| [OpenRLHF](https://github.com/OpenRLHF/OpenRLHF) | LLM post-training | Distributed RLHF/post-training stack; điểm tham khảo cho actor, critic, reward và rollout. |
| [Optax](https://github.com/google-deepmind/optax) | Optimizer library | Các optimizer và gradient transformations trong hệ JAX; đọc state, schedules và clipping. |
| [Optuna](https://github.com/optuna/optuna) | Hyperparameter search | Tổ chức tuning/search; tính cả search budget khi so procedures. |
| [Outlines](https://github.com/dottxt-ai/outlines) | Structured generation | Constrained/structured output workflows; kiểm support và decoding behavior theo backend. |
| [PEFT](https://github.com/huggingface/peft) | Parameter-efficient tuning | Adapters/LoRA và quản lý trainable parameters; đi cùng model/data/trainer phù hợp. |
| [PettingZoo](https://github.com/Farama-Foundation/PettingZoo) | Multi-agent environments | APIs và environments cho multi-agent RL; phân biệt joint-policy với single-agent loops. |
| [prime-rl](https://github.com/PrimeIntellect-ai/prime-rl) | LLM RL trainer · Chuyên biệt | RL training stack trong hệ Prime Intellect; đi cùng environment/verifier contracts. |
| [PufferLib](https://github.com/PufferAI/PufferLib) | RL environments & training · Chuyên biệt | Environment/vectorization và RL tooling cho throughput-oriented experiments. |
| [PyMC](https://github.com/pymc-devs/pymc) | Bayesian inference · Chuyên biệt | Khai báo probabilistic models và posterior inference cho các ví dụ thống kê. |
| [PyTorch](https://github.com/pytorch/pytorch) | Deep learning | Tensor, autograd, modules, optimizers và distributed primitives; nền tảng chính để đọc code khóa học. |
| [Quarto](https://github.com/quarto-dev/quarto-cli) | Tài liệu tái lập | Biên soạn notebook/report có prose, code và figures trong một workflow. |
| [Ray RLlib](https://github.com/ray-project/ray) | Distributed RL | RL algorithms/training và distributed execution; Ray còn có Tune cho experiment search. |
| [RLinf](https://github.com/RLinf/RLinf) | RL systems · Chuyên biệt | Hạ tầng RL cho reasoning và embodied/agent workloads; so sánh scheduling và environment boundaries. |
| [ROLL](https://github.com/alibaba/ROLL) | LLM RL trainer · Chuyên biệt | Distributed RL post-training stack; thêm một cách tổ chức workers và rollout/training. |
| [RULER](https://github.com/NVIDIA/RULER) | Long-context benchmark · Mã tham chiếu | Mã benchmark long-context tasks; phân biệt accepted window với usable context. |
| [scikit-learn](https://github.com/scikit-learn/scikit-learn) | ML cổ điển | Pipelines, clustering, classification và evaluation; baseline trước khi cần một neural stack. |
| [SciPy](https://github.com/scipy/scipy) | Toán khoa học | Phân phối xác suất, tối ưu số, tích phân và các bộ giải để đối chiếu toy examples. |
| [Sentence Transformers](https://github.com/huggingface/sentence-transformers) | Embedding | Train/use sentence embeddings, rerankers và similarity/retrieval pipelines. |
| [SentencePiece](https://github.com/google/sentencepiece) | Tokenization | Subword tokenization và tokenizer training; đối chiếu Unigram/BPE và text preprocessing. |
| [SGLang](https://github.com/sgl-project/sglang) | Inference & rollout | Serving/generation runtime; đọc cache, scheduling và rollout–training integration. |
| [SimPO reference](https://github.com/princeton-nlp/SimPO) | Preference reference · Mã tham chiếu | Implementation nghiên cứu SimPO để đối chiếu mean log-probability, margin và configuration. |
| [SkyRL](https://github.com/skyrl-project/SkyRL) | LLM RL trainer · Chuyên biệt | RL training và environment integration cho language-model/agent workflows. |
| [slime](https://github.com/THUDM/slime) | LLM RL trainer | RL training stack gắn training backend với rollout generation; xem dataflow và weight synchronization. |
| [smolagents](https://github.com/huggingface/smolagents) | Agent toolkit | Công cụ xây agents với models và tools trong hệ Hugging Face. |
| [Stable-Baselines3](https://github.com/DLR-RM/stable-baselines3) | RL thuật toán | PyTorch implementations cho các thuật toán RL phổ biến; bắt đầu từ env nhỏ trước LLM RL. |
| [statsmodels](https://github.com/statsmodels/statsmodels) | Thống kê | Statistical models, estimation và diagnostics; hữu ích khi đọc likelihood và uncertainty. |
| [SWE-agent](https://github.com/SWE-agent/SWE-agent) | Software agent | Agent system cho software tasks; đối chiếu tool interface và trajectory structure. |
| [SWE-bench](https://github.com/SWE-bench/SWE-bench) | Agent benchmark & harness | Đánh giá giải software issues; ghi environment, patch/test và task-split contracts. |
| [SymPy](https://github.com/sympy/sympy) | Toán ký hiệu | Biến đổi biểu thức, đạo hàm và kiểm các dẫn xuất nhỏ bằng symbolic algebra. |
| [TD-MPC2](https://github.com/nicklashansen/tdmpc2) | Model-based RL reference · Mã tham chiếu | Mã tham chiếu latent model-based control và planning; không mặc định là LLM trainer. |
| [TensorBoard](https://github.com/tensorflow/tensorboard) | Training diagnostics | Xem scalars, histograms và training diagnostics; một curve không tự là causal evidence. |
| [TensorRT-LLM](https://github.com/NVIDIA/TensorRT-LLM) | Inference runtime · Chuyên biệt | Hệ tối ưu inference trên NVIDIA GPUs; model/hardware support cần xem theo release. |
| [Tianshou](https://github.com/thu-ml/tianshou) | RL library · Chuyên biệt | Modular RL training với policy, collector và replay buffer abstractions. |
| [tiktoken](https://github.com/openai/tiktoken) | Tokenization | BPE tokenizer library để khảo sát bytes, token boundaries và token accounting. |
| [Tinker Cookbook](https://github.com/thinking-machines-lab/tinker-cookbook) | Recipes + training service · Chuyên biệt | Recipes SFT/RL/preference cho Tinker; cookbook mở nhưng training sử dụng dịch vụ Tinker. Đối chiếu service-backed training với stack tự vận hành; không coi cookbook là local trainer. |
| [Tokenizers](https://github.com/huggingface/tokenizers) | Tokenization | Huấn luyện và thực thi tokenizer pipelines; xem normalization, pre-tokenization và special tokens. |
| [TorchForge](https://github.com/meta-pytorch/torchforge) | LLM RL systems · Mã tham chiếu | PyTorch-native post-training abstractions và scalable implementations để đối chiếu trainer/runtime separation. README thông báo development paused và hợp nhất LLM training về TorchTitan; dùng để đọc kiến trúc tham chiếu. |
| [TorchRL](https://github.com/pytorch/rl) | RL library | TensorDict-based RL components, collectors và objectives trong hệ PyTorch. |
| [TorchTitan](https://github.com/pytorch/torchtitan) | Distributed training | PyTorch-native reference stack cho large-scale model training và parallelism. |
| [Transformers](https://github.com/huggingface/transformers) | Model library | Model/tokenizer APIs, causal LM forward và generation; điểm vào hệ Hugging Face. |
| [TRL](https://github.com/huggingface/trl) | LLM post-training | Các trainer/recipes cho SFT, preference optimization, RL và distillation trong hệ Hugging Face. |
| [Unsloth](https://github.com/unslothai/unsloth) | Fine-tuning toolkit | Hệ công cụ tối ưu fine-tuning và RL workflows; chọn đúng model/hardware-supported path. |
| [Verifiers](https://github.com/PrimeIntellect-ai/verifiers) | RL environments & reward · Chuyên biệt | Xây environment, rollout và reward interfaces cho language-model RL. |
| [verl](https://github.com/verl-project/verl) | LLM RL trainer | Distributed RL post-training; đọc PPO/GRPO dataflow, rollout, reward và actor updates. |
| [vLLM](https://github.com/vllm-project/vllm) | Inference & rollout | Batched generation, serving và KV-cache management; backend rollout khác RL trainer. |
| [Weights & Biases](https://github.com/wandb/wandb) | Tracking platform & SDK | Theo dõi experiments và artifacts qua SDK/platform; có dịch vụ và lựa chọn triển khai. |
| [xFormers](https://github.com/facebookresearch/xformers) | Transformer kernels · Chuyên biệt | Building blocks/optimized operators để đối chiếu attention implementations. |
| [XGBoost](https://github.com/dmlc/xgboost) | Gradient boosting | Tree ensembles cho tabular baselines; so sánh data/metric với neural models. |
| [XGrammar](https://github.com/mlc-ai/xgrammar) | Grammar engine · Chuyên biệt | Grammar-guided constrained decoding; không thay cho semantic correctness verifier. |
| [Zotero](https://github.com/zotero/zotero) | Quản lý nguồn | Lưu paper, annotations và bibliography để truy claim về nguồn gốc. |

## Tích hợp và phạm vi xác minh

Nguồn biên tập ở [projects.json](../curriculum_data/framework_map_v5/projects.json), mapping chương ở [chapters.json](../curriculum_data/framework_map_v5/chapters.json). [Source review](../curriculum_data/framework_map_v5/source_review.json) ghi ngày tra nguồn, phạm vi đọc, URL canonical và maintenance notices đã xác định; không audit toàn bộ code/features hoặc compatibility matrix.

Stage `source_and_tests/framework_map_v5.py` chạy sau Mid-training và trước progress registration. Framework block được render trước Profile/Scaffolding/Preflight, rồi được loại khỏi reading-block slices để giữ vị trí Pause/Studio của phần học. Native details/summary mở danh sách bổ sung; layout có rules cho màn hình nhỏ và dùng màu theo theme hiện có.

Đã build HTML và kiểm tĩnh source/inline-JS syntax, phủ các chương/nhóm, generated HTML nesting, URLs, số mục, payload/order, ledger và việc giữ toàn bộ teaching/quiz/studio content cũ. Framework stage không thêm bài/quiz; sau đợt Offline RL, inventory hiện là 272 navigation entries, 270 content pages, 268 bài có quiz, 311 embedded Python, 28 GPU scripts và 189 standalone labs. Không chạy test suite, lab, browser rendering, model, installation hoặc kiểm GitHub Pages. [Release status](../curriculum_data/framework_map_v5/release_status.json).

Offline RL panel đã được mở rộng để dẫn O1–O9 và thêm Transformers/Datasets vào nhóm phù hợp; vẫn 118 projects, 69 panels. [Đợt rà Offline RL](OFFLINE_RL_FOUNDATIONS_AUDIT.md).
