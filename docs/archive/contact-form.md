# Deferred contact form

Preserved from the commented-out form in the older Contact component.
This fenced example is documentation only. It is not rendered or submitted by
the current site. Email contact continues to use mailto until a real form
submission service is deliberately implemented.

```astro
<form class="contact-form reveal" id="contactForm">
  <div class="form-row">
    <div class="form-group">
      <label class="mono" for="name">Name</label>
      <input type="text" id="name" name="name" required autocomplete="off" />
    </div>
    <div class="form-group">
      <label class="mono" for="email">Email</label>
      <input type="email" id="email" name="email" required autocomplete="off" />
    </div>
  </div>
  <div class="form-group">
    <label class="mono" for="message">Message</label>
    <textarea id="message" name="message" rows="5" required></textarea>
  </div>
  <button type="submit" class="btn btn-primary btn-full">Send It →</button>
</form>
```
