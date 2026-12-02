# Dia4AI App-First Product Architecture

## Product decision

Dia4AI Shop now treats the **ready-to-use application** as the primary catalogue product. Supporting files and knowledge are part of the product experience rather than an unrelated download catalogue.

A published app product can contain:

- a working app/workspace
- genuine product samples
- ready-made templates and code
- field books, notes and study material where appropriate
- exam/practice sessions where appropriate
- examples and reference material
- an in-product Dia assistant
- product-specific guidance and starter prompts

## Customer journey

```
Explore Our Collection
        |
        v
Product page
        |
        +--> inspect real sample, contents, limitations and price
        |
        v
Buy
        |
        v
Server verifies payment
        |
        v
Open purchased app
        |
        +--> Workspace
        +--> Samples
        +--> Resources
        +--> Dia Product Assistant
```

The app must not be opened as purchased content merely because a browser was redirected from a payment provider. Access is granted from the server after the order is marked fulfilled.

## Dia inside the app

Dia receives the product context and helps the customer operate the purchased application.

Typical questions include:

- How do I fill this?
- What should I enter here?
- Show me a completed example.
- Explain this calculation.
- How do I use this drawing workflow?
- Create a draft from my verified project notes.
- What evidence is required before I close this item?

Dia must stay within the verified product capability and must not invent features, samples, standards, professional approvals or deliverables.

## Product resources

Resources are product-scoped. They should not be presented as generic unrelated downloads.

For example, a Civil QA/QC app can include:

- inspection checklist sample
- QA/QC report template
- field notes
- observation examples
- project workflow prompts
- relevant study/reference material

A study app can instead include:

- chapter notes
- worked examples
- practice questions
- exam sessions
- book/guide content
- answer explanations where permitted

## Custom product path

The second primary path remains **Have an Idea? Build It**.

Dia Product Guide should take a requirement through:

1. discovery
2. requirement clarification
3. scope
4. feature definition
5. resource plan
6. architecture/design
7. implementation
8. automated testing
9. QA/QC against the requirements
10. acceptance review
11. delivery/access

The system must distinguish verified existing capabilities from proposed work. A plan is not evidence that the final application has already been built.

## Commerce invariants

- Payment is never taken during planning.
- Product price and order total are server-controlled.
- Payment redirects do not grant access.
- Purchased app access requires a fulfilled order for the product.
- Product samples must be genuine and product-specific when labelled as samples.
- Illustrative artwork must never be presented as a customer deliverable.
- Standard ready-made products can remain within the existing USD $1–$2 policy.
- Custom professional applications require a separate scope and quote.
- Payment, fulfilment and access records must remain auditable.

## Current implementation boundary

This branch adds the app-first product shell, protected purchased-app access route, product-specific Dia context, sample/resource presentation and the first reference app manifest.

It does **not** invent a catalogue of sellable applications. A product becomes commercially available only after its actual application, sample, resource bundle, fulfilment path, licence/usage terms and acceptance checks are verified and published through the existing commerce controls.
