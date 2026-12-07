# 本地图片素材归属

图片均来自 Wikimedia Commons，原图下载后保存在本地 assets/images/source/（该目录被 .gitignore 排除），页面只引用压缩后的 WebP，不使用远程热链。

| 本地文件 | 来源页 | 许可/作者 | 用途 |
| --- | --- | --- | --- |
| mountain-pavilion.webp | [Pavilions in the Mountains of the Immortals by Qiu Ying](https://commons.wikimedia.org/wiki/File:Pavilions_in_the_Mountains_of_the_Immortals_by_Qiu_Ying.jpg) | Public domain；Qiu Ying | 首页水墨山水、个人中心头图、课程详情头图 |
| mountain-ink 原图 | [米友仁云山墨戏图卷](https://commons.wikimedia.org/wiki/File:%E7%B1%B3%E5%8F%8B%E4%BB%81%E4%BA%91%E5%B1%B1%E5%A2%A8%E6%88%8F%E5%9B%BE%E5%8D%B7.png) | Public domain；Mi Youren（米友仁） | 备用水墨素材；原图尺寸过大，当前页面采用 Qiu Ying 的压缩版本 |
| taichi-01.webp | [TaiCHI](https://commons.wikimedia.org/wiki/File:TaiCHI.jpg) | CC BY-SA 4.0；Jalalkhalkhali | 首页 Hero、太极拳课程卡片 |
| taichi-02.webp | [Tai-Chi posture](https://commons.wikimedia.org/wiki/File:Tai-Chi-posture-Sensei_sandeep_desai.jpg) | CC BY 4.0；Sensei sandeep | 课程推荐大卡片 |
| baduanjin-01.webp | [Baduanjin qigong edit1](https://commons.wikimedia.org/wiki/File:Baduanjin_qigong_edit1.jpg) | Public domain；Gueyang Shanren | 八段锦课程卡片 |
| baduanjin-02.webp | [Baduanjin qigong](https://commons.wikimedia.org/wiki/File:Baduanjin_qigong.jpg) | Public domain；Gueyang Shanren | 八段锦备用课程卡片 |
| stance.webp | [Stance](https://commons.wikimedia.org/wiki/File:Stance.jpg) | Public domain；Jbutera | 基本功/马步课程卡片 |
| sword-form.webp | [Martin Pendzialek sword form](https://commons.wikimedia.org/wiki/File:Martin-Pendzialek-lehrer-fuer-qigong-taijiquan-zeigt-schwertform-aus-chen-stil-taijiquan.jpg) | CC BY 3.0；Fotoinfo Ulla Schmitz | 传统剑术课程卡片 |
| taijijian.webp | [Traditional Chinese Tai Chi Sword](https://commons.wikimedia.org/wiki/File:Traditional_Chinese_Tai_Chi_Sword_%28Taijijian%29_with_solid_jichi_wood_scabbard_and_red_tassel_2026.jpg) | CC BY-SA 4.0；Jackxu0613 | 太极剑备用素材 |

## 用户提供的课程人物素材

以下 13 张图片由项目用户直接提供并授权用于本项目课程封面。原始 PNG 保存在被忽略的 `assets/images/source/`，页面引用对应的本地 WebP；图片许可/肖像权未由项目方独立核验，发布前请由素材提供方确认。

| 本地文件 | 课程 | 用途 |
| --- | --- | --- |
| course-taiji.webp | 太极拳 | 课程封面、首页 Hero |
| course-changquan.webp | 长拳 | 课程封面 |
| course-bagua.webp | 八卦掌 | 课程封面 |
| course-jian.webp | 剑术 | 课程封面 |
| course-dao.webp | 刀法 | 课程封面 |
| course-qiang.webp | 枪法 | 课程封面 |
| course-sanda.webp | 散打 | 课程封面 |
| course-wingchun.webp | 咏春拳 | 课程封面 |
| course-baji.webp | 八极拳 | 课程封面 |
| course-xingyi.webp | 形意拳 | 课程封面 |
| course-shaolin.webp | 少林拳 | 课程封面 |
| course-gun.webp | 棍术 | 课程封面 |
| course-wudang.webp | 武当拳 | 课程封面 |

## 处理方式

- 原始素材只用于本地处理和留档，不被页面直接引用。
- 页面使用 ffmpeg 导出的 WebP，最长边约 1600px，质量约 78。
- 课程卡片通过现有 .cover-* 类引用本地 WebP；未改变课程数据、路由或业务逻辑。
