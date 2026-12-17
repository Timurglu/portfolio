const contact = document.querySelector('#contact');
contact.onclick = async () => {
  try {
    await navigator.clipboard.writeText('@Timurgl');
    contact.textContent = 'Скопировано';
    setTimeout(() => { contact.textContent = '@Timurgl ⧉'; }, 1800);
  } catch {
    window.prompt('Скопируйте Telegram', '@Timurgl');
  }
};
