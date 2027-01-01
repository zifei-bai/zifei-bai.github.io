---
permalink: /
title: "About Me"
author_profile: true
redirect_from: 
  - /about/
  - /about.html

poster:
  - image_path: poster_screenshot.webp
    alt: "Poster thumbnail"
    title: '<span style="font-size:0.95rem;">Investigating How Small Transformers Learn Arithmetic: Self-Improvement and Beyond</span>'
    excerpt: This project was conducted during URPS 2025, presented in both URPS 2025 Poster Session and [CSE’s First Undergraduate Research Symposium](https://cse.engin.umich.edu/stories/cses-first-undergraduate-research-symposium-showcases-outstanding-work)
    url: /files/URPS_Poster_Undergrad_symposium.pdf   # 图片与标题都会链接到这个 PDF
    btn_label: "View Poster"
    btn_class: "btn--small"
---


<style>



  .btn {
    text-decoration: none !important;
  }
  .poster-top {
    margin-top: 2rem;   /* 改这里，2rem 大概等于两行字高 */
  }
  /* 把整块改成左右两栏的 flex 布局，并顶对齐 */
  .poster-top .archive__item {
    display: flex !important;
    align-items: flex-start !important;
    gap: 1rem;
  }

  /* 左栏：缩略图 */
  .poster-top .archive__item-teaser {
    flex: 0 0 35% !important;   /* 改这里的 30% 为你想要的比例 */
    max-width: 35% !important;
    margin: 0 !important;       /* 取消主题给图片的默认外边距 */
    float: none !important;     /* 关闭 float，不然会干扰布局 */
  }

  /* 右栏：文字主体 */
  .poster-top .archive__item-body {
    flex: 1 1 65% !important;   /* 与上面 30% 对应 */
    max-width: 65% !important;
  }

  /* 细节：标题/摘要的间距 */
  .poster-top .archive__item-title { margin-top: 0 !important; margin-bottom: 0rem !important; }
  .poster-top .archive__item-excerpt { margin-top: 0rem !important; }
</style>

Hi👋! I am a master's student in Computer Science at the University of Michigan, Ann Arbor, where I previously earned my B.S. in Computer Science. In Summer 2027, I will be interning at Google in Sunnyvale, California. Feel free to connect with me on [LinkedIn](https://www.linkedin.com/in/zifei-bai-profile/).

My research interests lie in the scientific understanding of foundation models and their applications. Currently, I am working on World Models with [Prof. Qing Qu](https://qingqu.engin.umich.edu/) at [DeepThink Lab](https://deepthink-umich.github.io/). Previously, I studied Transformers' length generalization with [Zhiwei Xu](https://zhiweixx.github.io/). My earlier research experience also included work under the supervision of [Prof. Wei Hu](https://weihu.me/). I was also a member of [URPS](https://lsa.umich.edu/stats/undergraduate-students/undergraduate-research-opportunities-.html), where I was supervised by [Prof. Yixin Wang](https://yixinwang.github.io/).

# Work Experience

{% comment %} newest first. The Block M is the one from the URPS poster, in Michigan's maize {% endcomment %}
{% capture block_m %}<svg width="32" height="23" viewBox="0 0 413 297" role="img" aria-label="University of Michigan"><path fill="#FFCB05" d="M0 0H122L206.5 117 291 0H413V84H381V213H413V297H257V213H291V130L206.5 244 122 130V213H156V297H0V213H32V84H0Z"/></svg>{% endcapture %}
<div class="jobs">
  <div class="job">
    <div class="job__logo job__logo--brand">
      <svg width="28" height="28" viewBox="0 0 48 48" role="img" aria-label="Google"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
    </div>
    <div class="job__body">
      <div class="job__head"><h3 class="no_toc">Google</h3><span class="job__when">Summer 2027</span></div>
      <div class="job__role">Incoming Intern · Sunnyvale, California</div>
    </div>
  </div>
  <div class="job">
    <div class="job__logo job__logo--umich">{{ block_m }}</div>
    <div class="job__body">
      <div class="job__head"><h3 class="no_toc">University of Michigan</h3><span class="job__when">Aug – Dec 2026</span></div>
      <div class="job__role">Teaching Assistant, EECS 453 (Principles of Machine Learning)</div>
    </div>
  </div>
  <div class="job">
    <div class="job__logo job__logo--umich">{{ block_m }}</div>
    <div class="job__body">
      <div class="job__head"><h3 class="no_toc">University of Michigan</h3><span class="job__when">Aug 2025 – May 2026</span></div>
      <div class="job__role">Peer Advisor, Department of Statistics</div>
      <p><a href="https://lsa.umich.edu/stats/undergraduate-students/advising/undergrad-peer-advising.html">Current website</a> · <a href="{{ '/images/Peer_Advisor_Web.jpg' | relative_url }}">Archived website</a> (a screenshot of the Winter 2026 page featuring my profile)</p>
    </div>
  </div>
  <div class="job">
    <div class="job__logo"><i class="fas fa-briefcase" aria-hidden="true"></i></div>
    <div class="job__body">
      <div class="job__head"><h3 class="no_toc">MiningGoat</h3><span class="job__when">May – Aug 2024</span></div>
      <div class="job__role">Intern</div>
      <p>Built an internal natural-language-to-SQL platform using Python, Node.js, and the Claude API, enabling 20 non-technical employees to retrieve company data.</p>
    </div>
  </div>
</div>

# Projects and Publications
<!-- <hr style="height: 1px; background-color: #e0e0e0; border: none; margin: 30px 0;">
<div class="pub-item">
    <div class="pub-title">Sliding Critical Band in RoPE-based Length Extrapolation</div>
    <div class="pub-authors">
        Zifei Bai & Zhiwei Xu
    </div>
    <div class="pub-status">Submitted.</div>
</div>
<hr style="height: 1px; background-color: #e0e0e0; border: none; margin: 30px 0;"> -->
---

### [Sliding Critical Band in RoPE-based Length Extrapolation](https://openreview.net/forum?id=y2IeQSTxmc)

**Zifei Bai** & Zhiwei Xu

*DeLTa Workshop @ ICLR 2026*

---

<div class="poster-top">
  {% include feature_row id="poster" type="left" %}
</div>

# Misc


I am originally from Beijing, China. I love travelling during the vacations. I have been playing the accordion🪗 for over 15 years. 

<iframe id="travel-map" title="Travel map" style="max-width:100%" data-src="https://www.google.com/maps/d/u/0/embed?mid=1qRlN8nTq61C61jmh1ZTKZ-FRoDox6ec&ehbc=2E312F&noprof=1" width="600" height="480"></iframe>
<script>
/* Google's map is slow: it is only fetched shortly before it scrolls into view, so the page does not wait for it */
(function () {
  var map = document.getElementById('travel-map');
  function show() { map.src = map.dataset.src; }
  if (!window.IntersectionObserver) return show();
  new IntersectionObserver(function (seen, io) { if (seen[0].isIntersecting) { io.disconnect(); show(); } }, { rootMargin: '600px' }).observe(map);
})();
</script>
<div></div>
<img src="/images/shenzhen2019.webp" width="1200" height="676" loading="lazy" decoding="async" style="margin-top:2rem; max-width:600px; width:100%;" alt="Playing the accordion on stage in Shenzhen, 2019">
