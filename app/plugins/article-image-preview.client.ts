export default defineNuxtPlugin(() => {
  const dialog = document.createElement('dialog')
  if (typeof dialog.showModal !== 'function') return

  dialog.className = 'article-image-preview'
  dialog.setAttribute('aria-label', 'Powiększenie ilustracji')
  dialog.innerHTML = `
    <div class="article-image-preview__frame">
      <button type="button" class="article-image-preview__close" aria-label="Zamknij podgląd" autofocus></button>
      <div class="article-image-preview__content">
        <div class="article-image-preview__media"></div>
        <p aria-live="polite" class="article-image-preview__caption" hidden></p>
      </div>
      <button type="button" class="article-image-preview__nav" data-step="-1" aria-label="Poprzednia ilustracja"></button>
      <button type="button" class="article-image-preview__nav" data-step="1" aria-label="Następna ilustracja"></button>
    </div>
  `

  const frame = dialog.querySelector<HTMLElement>('.article-image-preview__frame')!
  const content = dialog.querySelector<HTMLElement>('.article-image-preview__content')!
  const media = dialog.querySelector<HTMLElement>('.article-image-preview__media')!
  const caption = dialog.querySelector<HTMLParagraphElement>('.article-image-preview__caption')!
  const closeButton = dialog.querySelector<HTMLButtonElement>('.article-image-preview__close')!
  const controls = dialog.querySelectorAll<HTMLButtonElement>('[data-step]')
  let gallery: HTMLAnchorElement[] = []
  let index = 0
  let trigger: HTMLAnchorElement | null = null
  let selectedImage: HTMLImageElement | null = null
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const fadeDuration = 200
  let displayedThumbnail: HTMLImageElement | null = null
  let closing = false
  let opening: Animation | undefined

  function stopAnimations() {
    frame.getAnimations().forEach(animation => animation.cancel())
    content.getAnimations().forEach(animation => animation.cancel())
  }

  function resizeFrame(from: DOMRect, duration: number) {
    const to = frame.getBoundingClientRect()
    if (from.width !== to.width || from.height !== to.height) {
      frame.animate([
        { width: `${from.width}px`, height: `${from.height}px` },
        { width: `${to.width}px`, height: `${to.height}px` }
      ], { duration, easing: 'ease-in-out' })
    } else {
      duration = 0
    }

    // Keep the new image hidden until the frame reaches its final size.
    content.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: fadeDuration, delay: duration, fill: 'backwards', easing: 'ease-in-out'
    })
  }

  function fit() {
    const image = media.querySelector('img')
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

  function animatePreview(reverse = false) {
    if (reducedMotion.matches || !frame.animate) return
    const options: KeyframeAnimationOptions = {
      duration: 300,
      direction: reverse ? 'reverse' : 'normal',
      fill: reverse ? 'forwards' : 'none'
    }
    const from = displayedThumbnail?.getBoundingClientRect()
    const to = media.querySelector('img')?.getBoundingClientRect()
    if (dialog.classList.contains('article-image-preview--gallery') ||
        !from?.width || !from.height || !to?.width || !to.height) {
      return frame.animate([{ opacity: 0 }, { opacity: 1 }], { ...options, easing: 'ease-in-out' })
    }

    // Reversing easeInSine gives the easeOutSine return to the thumbnail.
    const offset = `translate(${from.left - to.left}px, ${from.top - to.top}px)`
    const scale = `scale(${from.width / to.width}, ${from.height / to.height})`
    return frame.animate([{ transform: `${offset} ${scale}` }, { transform: 'none' }], {
      ...options, easing: 'cubic-bezier(.47, 0, .745, .715)'
    })
  }

  function closePreview() {
    if (closing || !dialog.open) return
    closing = true
    selectedImage = null
    let exit
    if (opening?.playState === 'running' && !reducedMotion.matches) {
      opening.reverse()
      exit = opening
    } else {
      stopAnimations()
      exit = animatePreview(true)
    }
    if (!exit) return dialog.close()
    exit.finished.then(() => dialog.close(), () => dialog.close())
  }

  closeButton.addEventListener('click', closePreview)
  dialog.addEventListener('cancel', event => {
    event.preventDefault()
    closePreview()
  })
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closePreview()
  })
  dialog.addEventListener('close', () => {
    stopAnimations()
    closing = false
    opening = undefined
    displayedThumbnail = null
    gallery = []
    selectedImage = null
    media.replaceChildren()
    frame.style.removeProperty('width')
    trigger?.focus({ preventScroll: true })
    trigger = null
  })
  window.addEventListener('resize', () => {
    if (closing) return
    frame.getAnimations().forEach(animation => animation.cancel())
    fit()
  })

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
    dialog.classList.toggle('article-image-preview--gallery', inGallery)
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
    if (!closing && gallery.length > 1) showImage((index + step + gallery.length) % gallery.length)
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
    stopAnimations()
    const fullImage = new Image()
    fullImage.alt = thumbnail.alt
    selectedImage = fullImage

    function openPreview() {
      if (dialog.open) return
      if (!dialog.isConnected) document.body.append(dialog)
      dialog.showModal()
    }

    fullImage.addEventListener('load', async () => {
      if (selectedImage !== fullImage || !link.isConnected) return
      const initial = !dialog.open
      const animate = !reducedMotion.matches && typeof frame.animate === 'function'
      if (!initial && animate) {
        const fade = content.animate([{ opacity: 1 }, { opacity: 0.3 }], {
          duration: fadeDuration, easing: 'ease-in-out'
        })
        try {
          await fade.finished
        } catch {
          // A newer selection or closing the dialog cancelled this transition.
          return
        }
      }
      const fromFrame = frame.getBoundingClientRect()
      if (selectedImage !== fullImage || !link.isConnected) return
      displayedThumbnail = thumbnail
      media.replaceChildren(fullImage)
      caption.textContent = link.title.trim()
      caption.hidden = !caption.textContent
      openPreview()
      fit()

      if (initial) opening = animatePreview()
      else if (animate) resizeFrame(fromFrame, isGalleryImage(link) ? 900 : 300)
    }, { once: true })

    fullImage.addEventListener('error', () => {
      if (selectedImage !== fullImage || !link.isConnected) return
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
