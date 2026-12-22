// "Copy email address" button. The address is also a plain link, so the page works without this.
{
  const button = document.getElementById('copy');
  const status = document.getElementById('copied');
  const label = button.textContent;

  button.addEventListener('click', async () => {
    let message = 'Email address copied';
    try {
      await navigator.clipboard.writeText('joshuajarmolych@gmail.com');
    } catch {
      message = 'Copy failed, please select it above';
    }
    button.textContent = message;
    status.textContent = message;
    setTimeout(() => { button.textContent = label; status.textContent = ''; }, 2500);
  });
}

// Play the Fractalite recording only while it is on screen, unless the visitor prefers less motion.
{
  const video = document.querySelector('#fractalite video');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.5 });
    watcher.observe(video);
  }
}
