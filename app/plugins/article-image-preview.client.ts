export default defineNuxtPlugin(() => {
  const dialog = document.createElement('dialog')
  if (typeof dialog.showModal !== 'function') return

  dialog.className = 'article-image-preview'
  dialog.setAttribute('aria-label', 'Powiększenie ilustracji')
  dialog.innerHTML = `
    <div class="article-image-preview__frame">
      <button type="button" class="article-image-preview__close" aria-label="Zamknij podgląd" autofocus></button>
      <div class="article-image-preview__media"></div>
      <button type="button" class="article-image-preview__nav" data-step="-1" aria-label="Poprzednia ilustracja"></button>
      <button type="button" class="article-image-preview__nav" data-step="1" aria-label="Następna ilustracja"></button>
      <p aria-live="polite" class="article-image-preview__caption" hidden></p>
    </div>
  `

  const frame = dialog.querySelector<HTMLElement>('.article-image-preview__frame')!
  const media = dialog.querySelector<HTMLElement>('.article-image-preview__media')!
  const caption = dialog.querySelector<HTMLParagraphElement>('.article-image-preview__caption')!
  const closeButton = dialog.querySelector<HTMLButtonElement>('.article-image-preview__close')!
  const controls = dialog.querySelectorAll<HTMLButtonElement>('[data-step]')
  let gallery: HTMLAnchorElement[] = []
  let index = 0
  let trigger: HTMLAnchorElement | null = null
  let image: HTMLImageElement | null = null
  let opening: Animation | undefined

  function fit() {
    if (!dialog.open || !image?.naturalWidth) return
    const ratio = image.naturalWidth / image.naturalHeight
    const maxHeight = Math.max(1, dialog.clientHeight - 60)
    let width = Math.max(1, Math.min(image.naturalWidth, dialog.clientWidth - 60))
    // Measure the caption at the image width. Shrinking can make it wrap onto more lines.
    while (true) {
      frame.style.width = `${width + 20}px`
      const available = Math.max(1, maxHeight - caption.getBoundingClientRect().height)
      const fitted = Math.max(1, Math.floor(available * ratio))
      if (fitted >= width) break
      width = fitted
    }
    image.style.width = `${width}px`
  }

  closeButton.addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
  dialog.addEventListener('close', () => {
    opening?.cancel()
    gallery = []
    image = null
    media.replaceChildren()
    frame.style.removeProperty('width')
    trigger?.focus({ preventScroll: true })
    trigger = null
  })
  window.addEventListener('resize', fit)

  document.addEventListener('click', event => {
    if (
      event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
      !(event.target instanceof Element) || dialog.open
    ) return

    const link = event.target.closest<HTMLAnchorElement>('#TRESC a[href]')
    if (!link || !isImageLink(link)) return

    event.preventDefault()
    trigger = link
    const inGallery = isGalleryImage(link)
    gallery = Array.from(document.querySelectorAll<HTMLAnchorElement>('#TRESC a[href]'))
      .filter(candidate => isImageLink(candidate) && isGalleryImage(candidate) === inGallery)
    controls.forEach(button => { button.hidden = gallery.length < 2 })
    showImage(gallery.indexOf(link))
  })

  function isGalleryImage(link: HTMLAnchorElement) {
    return link.relList.contains('bookmark') || !!link.closest('#galeria, .article-gallery')
  }

  function isImageLink(link: HTMLAnchorElement) {
    if (link.hasAttribute('download') || !link.querySelector('img')) return false
    return ['http:', 'https:'].includes(link.protocol) &&
      /\.(?:avif|gif|jpe?g|png|svg|webp|bmp|ico)$/i.test(link.pathname)
  }

  function move(step: number) {
    if (gallery.length > 1) showImage((index + step + gallery.length) % gallery.length)
  }

  controls.forEach(button => {
    button.addEventListener('click', () => move(Number(button.dataset.step)))
  })
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key === 'ArrowLeft') move(-1)
    if (event.key === 'ArrowRight') move(1)
  })

  function showImage(position: number) {
    index = position
    const link = gallery[index]!
    const thumbnail = link.querySelector('img')!
    opening?.cancel()
    const fullImage = new Image()
    fullImage.alt = thumbnail.alt
    image = fullImage

    function openPreview() {
      if (dialog.open) return
      if (!dialog.isConnected) document.body.append(dialog)
      dialog.showModal()
    }

    fullImage.addEventListener('load', () => {
      if (image !== fullImage || !link.isConnected) return
      media.replaceChildren(fullImage)
      caption.textContent = link.title.trim()
      caption.hidden = !caption.textContent
      const initial = !dialog.open
      openPreview()
      fit()

      if (initial && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const from = thumbnail.getBoundingClientRect()
        const to = fullImage.getBoundingClientRect()
        if (from.width && from.height && to.width && to.height && frame.animate) {
          opening = frame.animate([
            { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`, opacity: 0.4 },
            { transform: 'none', opacity: 1 }
          ], { duration: 300, easing: 'cubic-bezier(.39, .575, .565, 1)' })
        }
      }
    }, { once: true })

    fullImage.addEventListener('error', () => {
      if (image !== fullImage || !link.isConnected) return
      const status = document.createElement('p')
      status.setAttribute('role', 'status')
      const directLink = document.createElement('a')
      directLink.href = link.href
      directLink.target = '_blank'
      directLink.rel = 'noopener noreferrer'
      directLink.textContent = 'Otwórz plik w nowej karcie'
      status.append('Nie udało się wczytać ilustracji. ', directLink)
      caption.hidden = true
      frame.style.removeProperty('width')
      media.replaceChildren(status)
      openPreview()
    }, { once: true })

    fullImage.src = link.href
  }
})
