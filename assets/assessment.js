(() => {
  const key = 'bazi-foundation-v1';
  const exam = document.querySelector('[data-foundation]');
  const gate = document.querySelector('[data-gate]');
  try {
    if (localStorage.getItem(key) === 'passed') {
      if (gate) {
        gate.hidden = true;
        document.querySelector('[data-advanced]').hidden = false;
      }
      if (exam) document.querySelector('[data-unlock]').hidden = false;
    }
  } catch {
    // The test still works when storage is disabled.
  }

  document.querySelectorAll('[data-assessment]').forEach(form => {
    const questions = [...form.querySelectorAll('fieldset')];
    const result = form.querySelector('[data-result]');
    function clearReview() {
      result.textContent = '';
      questions.forEach(question => {
        question.querySelector('.answer').hidden = true;
      });
    }
    form.addEventListener('reset', clearReview);
    form.addEventListener('input', clearReview);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const tally = new Map();
      let score = 0;
      questions.forEach(question => {
        const selected = [...question.querySelectorAll('input:checked')];
        const correct = [...question.querySelectorAll('input[data-correct]')];
        const matched = selected.length === correct.length &&
          selected.every((input, index) => input === correct[index]);
        score += Number(matched);
        const review = question.querySelector('.answer');
        review.hidden = false;
        review.firstElementChild.textContent = matched ? '答对。' : selected.length ? '答错。' : '未作答。';
        const topic = question.dataset.topic;
        if (!tally.has(topic)) tally.set(topic, {total: 0, missed: [], link: question.querySelector('.answer a')});
        const entry = tally.get(topic);
        entry.total++;
        if (!matched) entry.missed.push(question.dataset.number);
      });
      const threshold = Math.ceil(questions.length * 0.8);
      const passed = score >= threshold;
      const summary = document.createElement('p');
      summary.textContent = `${score} / ${questions.length} 分。达标线 ${threshold} 分。${passed ? '已达标。' : '请按错题回看后重做。'}`;
      result.replaceChildren(summary);
      const list = document.createElement('ul');
      tally.forEach(({total, missed, link}, topic) => {
        const item = document.createElement('li');
        item.textContent = `${topic} ${total - missed.length}/${total}`;
        if (missed.length) {
          item.append(` · 回顾第 ${missed.join('、')} 题 · `);
          if (link) item.append(link.cloneNode(true));
        }
        list.append(item);
      });
      result.append(list);
      if (exam && passed) {
        try {
          localStorage.setItem(key, 'passed');
          document.querySelector('[data-unlock]').hidden = false;
        } catch {
          result.append('浏览器无法保存通过状态，请允许本网站保存数据后再次交卷。');
        }
      }
      result.focus();
    });
  });
})();
