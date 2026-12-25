<div align="center">
  <h1>OpenXNav</h1>
  <h2>A Generalist Physical Agent for Any Open-World Navigation</h2>
</div>

<p align="center">
  Han&nbsp;Zheng<sup>1</sup>, Zhe&nbsp;Chen<sup>1</sup>, Yijian&nbsp;Li<sup>1</sup>, Guli&nbsp;Zhang<sup>2*</sup>, Kaixuan&nbsp;Wang<sup>2</sup>,<br>
  Xiaozhi&nbsp;Chen<sup>2</sup>, Shaojie&nbsp;Shen<sup>2</sup>, Ming&nbsp;Yang<sup>1</sup>, Tong&nbsp;Qin<sup>1†</sup>
</p>

<p align="center">
  <img src="assets/readme/sjtu-unit.svg" height="40" alt="¹ Shanghai Jiao Tong University">
  &nbsp;&nbsp;
  <img src="assets/readme/zyt-unit.svg" height="40" alt="² Zhuoyu Technology"><br>
  <img src="assets/readme/author-roles.svg" alt="* Project Leader · † Corresponding Author">
</p>

<p align="center">
  <a href="https://arxiv.org/abs/2612.39195"><img src="assets/readme/arxiv.svg" alt="arXiv 2612.39195"></a>
  <a href="https://wuyi2121.github.io/OpenXNav/#overview"><img src="assets/readme/video.svg" alt="Watch video"></a>
  <a href="https://wuyi2121.github.io/OpenXNav/"><img src="assets/readme/project.svg" alt="Project page"></a>
</p>

<p align="center"><em>Code will be released soon.</em></p>

<p align="center"><img src="assets/readme/trials.gif" width="100%" alt="OpenXNav crossing a street, boarding an escalator and climbing a footbridge"></p>

OpenXNav turns a foundation model into a generalist physical agent for **fully autonomous navigation**. In **16 real-world trials**, the robot travelled **5.270 km** across indoor and outdoor environments.

## 🧭 System Overview

1. **Multimodal Context** — By pairing each panorama with the robot’s position and heading, the model remembers what it saw and where.
2. **Digital & Physical Tools** — The model queries maps and points to a spot on visible ground. The controller turns that pixel into a 3D goal.
3. **Asynchronous Runtime** — The robot moves while the model plans its next step. Earlier interactions are compressed in the background.

![OpenXNav architecture showing the foundation model, motion controller and asynchronous runtime](assets/readme/architecture.jpg)

## 🌍 Generalization Across Environments & Tasks

**One architecture. Ten environments. Training-free.** OpenXNav navigates at night using daytime photos, finds a car from a single image and discovers a map it was never asked to look for.

![Field trials across ten environments with instructions given in words, photos and maps](assets/readme/field-trials.jpg)

## 🤖 Long-Horizon Autonomous Navigation

**The map ended at street level. Both destinations were upstairs.** A single instruction guided OpenXNav through a 1.723-km indoor–outdoor journey, collecting a meal on the second floor and delivering it to the third floor of the original building.

![Round-trip route and eight stages of the delivery, from map search to the final lift ride](assets/readme/delivery.jpg)

## 🧠 Memory, Action & Timing

**Remember more. Move precisely. Wait less.** Observations and their corresponding robot poses form a spatial memory that guides exploration. Pixel goals ground decisions in physical space, and asynchronous execution keeps the robot moving as it reasons.

![Experiments on visual memory, action representations and asynchronous execution](assets/readme/evaluation.png)

## 🙏 Acknowledgements

Our 3D local planner is based on [SCAN-Planner](https://github.com/wuyi2121/SCAN-Planner), a spatial collision-aware local planner for quadruped robots.

Our localization module is based on [Elevator-LIO](https://github.com/xiaofan4122/Elevator-LIO), a robust multi-floor extension of [FAST-LIO2](https://github.com/hku-mars/FAST_LIO).

## 📖 Citation

If you find OpenXNav helpful for your research, please cite our [paper](https://arxiv.org/abs/2612.39195).

```bibtex
@article{zheng2026openxnav,
  title={{OpenXNav}: A Generalist Physical Agent for Any Open-World Navigation},
  author={Zheng, Han and Chen, Zhe and Li, Yijian and Zhang, Guli and Wang, Kaixuan
          and Chen, Xiaozhi and Shen, Shaojie and Yang, Ming and Qin, Tong},
  journal={arXiv preprint arXiv:2612.39195},
  year={2026}
}
```
