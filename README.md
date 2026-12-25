<div align="center">
  <h1>OpenXNav</h1>
  <h2>A Generalist Physical Agent for Any Open-World Navigation</h2>
</div>

<p align="center">
  Han&nbsp;Zheng<sup>1</sup>, Zhe&nbsp;Chen<sup>1</sup>, Yijian&nbsp;Li<sup>1</sup>, Guli&nbsp;Zhang<sup>2*</sup>, Kaixuan&nbsp;Wang<sup>2</sup>,<br>
  Xiaozhi&nbsp;Chen<sup>2</sup>, Shaojie&nbsp;Shen<sup>2</sup>, Ming&nbsp;Yang<sup>1</sup>, Tong&nbsp;Qin<sup>1†</sup>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/sjtu-unit-dark.png"><source srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/sjtu-unit.png"><img height="40" alt="¹ Shanghai Jiao Tong University"></picture>
  &nbsp;&nbsp;
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/zyt-unit-dark.png"><source srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/zyt-unit.png"><img height="40" alt="² Zhuoyu Technology"></picture><br>
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/author-roles-dark.png"><source srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/author-roles.png"><img height="20" alt="* Project Leader · † Corresponding Author"></picture>
</p>

<p align="center">
  <a href="https://arxiv.org/abs/2612.39195"><picture><source srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/arxiv.png"><img height="20" alt="arXiv 2612.39195"></picture></a>
  <picture><source srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/video.png"><img height="20" alt="Video"></picture>
  <a href="https://zyt-aim.github.io/OpenXNav/"><picture><source srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/project.png"><img height="20" alt="Project page"></picture></a>
</p>

<p align="center"><em>Code will be released soon.</em></p>

<table>
  <tr>
    <th width="33%">Task 1 · Crosswalks</th>
    <th width="34%">Task 2 · Shopping mall</th>
    <th width="33%">Task 3 · Footbridge</th>
  </tr>
  <tr valign="top">
    <td>Follow the crosswalks around the intersection once and return to the start.</td>
    <td>Find Pizza Hut on 1F, a Thai restaurant on 2F, a spa on 3F and the cinema on 4F.</td>
    <td>Walk onto the pedestrian overpass and continue until you reach the intersection, then stop.</td>
  </tr>
</table>

<p align="center"><picture><source srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/trials.gif"><img width="100%" alt="OpenXNav crossing a street, boarding an escalator and climbing a footbridge"></picture></p>

OpenXNav turns a foundation model into a generalist physical agent for **fully autonomous navigation**. In **16 real-world trials**, the robot travelled **5.270 km** across indoor and outdoor environments.

## 🧭 System Overview

1. **Multimodal Context** — By pairing each panorama with the robot’s position and heading, the model remembers what it saw and where.
2. **Digital & Physical Tools** — The model queries maps and points to a spot on visible ground. The controller turns that pixel into a 3D goal.
3. **Asynchronous Runtime** — The robot moves while the model plans its next step. Earlier interactions are compressed in the background.

<picture><source srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/architecture.jpg"><img width="100%" alt="OpenXNav architecture showing the foundation model, motion controller and asynchronous runtime"></picture>

## 🌍 Generalization Across Environments & Tasks

**One architecture. Ten environments. Training-free.** OpenXNav navigates at night using daytime photos, finds a car from a single image and discovers a map it was never asked to look for.

<picture><source srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/field-trials.jpg"><img width="100%" alt="Field trials across ten environments with instructions given in words, photos and maps"></picture>

## 🤖 Long-Horizon Autonomous Navigation

**The map ended at street level. Both destinations were upstairs.** A single instruction guided OpenXNav through a 1.723-km indoor–outdoor journey, collecting a meal on the second floor and delivering it to the third floor of the original building.

<picture><source srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/delivery.jpg"><img width="100%" alt="Round-trip route and eight stages of the delivery, from map search to the final lift ride"></picture>

## 🧠 Memory, Action & Timing

**Remember more. Move precisely. Wait less.** Observations and their corresponding robot poses form a spatial memory that guides exploration. Pixel goals ground decisions in physical space, and asynchronous execution keeps the robot moving as it reasons.

<picture><source srcset="https://raw.githubusercontent.com/ZYT-AIM/OpenXNav/main/assets/readme/evaluation.png"><img width="100%" alt="Experiments on visual memory, action representations and asynchronous execution"></picture>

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
