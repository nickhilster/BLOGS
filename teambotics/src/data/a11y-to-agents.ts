export const a11yToAgentsContent = String.raw`# Accessibility Is Infrastructure for People—and the Agents Acting for Them

*Accessible interfaces can make software more legible to AI agents. Agent access is not a substitute for human accessibility, and it does not grant an agent permission to act.*

Accessibility is often handled as a compliance workstream after a product’s main interaction has already been designed. Standards and legal obligations matter, but accessibility also belongs in the architecture of the interaction itself. It shapes how a system exposes capabilities, names controls, communicates state, and supports different ways of navigating.

**Accessibility belongs in interaction architecture, not only in a compliance phase.**

That foundation matters as software agents begin operating applications on people’s behalf.

## One interface, more than one path

An agent operating a graphical application needs to determine what is on the screen, what each control means, what state the application is in, and what will happen next. Meaningful labels, roles, states, and focus behavior can give an agent structured information to work with.

Those same properties support people using screen readers, keyboards, switch devices, voice input, and other assistive technologies. Text alternatives can make non-text content available through another channel. Predictable navigation can reduce the effort required to find and operate controls.

**Accessible semantics can make interfaces more legible to agents, but they do not guarantee agent success.**

This is a design opportunity, not a claim that all agents use accessibility APIs. Agents may use a browser’s document structure, platform accessibility interfaces, screenshots, vision, direct application APIs, or a combination. Each route has different limits and risks. Teams should inspect the actual interaction path instead of assuming that one standard makes every interface usable by every actor.

## Keep disabled people at the centre

The fact that accessible design can support additional actors does not change whom accessibility standards are intended to serve. WCAG is guidance for making web content more accessible to people with disabilities. Agent task completion is not evidence of WCAG conformance, and a successful accessibility audit is not proof that an agent can safely operate a product.

**Agent task completion is not evidence of WCAG conformance.**

The human acceptance bar must remain explicit: test real journeys with disabled people and assistive technologies, alongside keyboard-only checks and standards-based evaluation. Agent-specific tests are additional evidence, with their own success criteria.

## Separate access from authority

An accessible interface makes controls and information more understandable. It does not give an agent permission to use them.

Teams should keep three questions distinct:

1. Can the actor discover the capability?
2. Can the actor understand its current state and likely effect?
3. Is the actor authorized to take this action now?

**Discovering a capability and being authorized to use it are different questions.**

The third question belongs to the product’s permission model. Reading a control does not authorize a click. A clear label does not grant access to protected data. A workflow that permits an agent to prepare an action may still require a person to approve it before anything consequential happens.

Agentic products need scoped permissions, meaningful review for consequential actions, records of what the agent observed and did, and practical ways to stop or recover from an action. Accessibility makes the surface legible; the authority layer controls what happens through it.

## Build and test the whole interaction

Product teams can start with foundations that make interfaces dependable for people:

- Use native controls and meaningful programmatic names, roles, and states.
- Make functionality available through the keyboard and keep focus visible and predictable.
- Provide text alternatives for meaningful non-text content, and captions or transcripts where needed.
- Communicate loading, errors, and completed actions in ways that people and assistive technologies can perceive.
- Test the end-to-end journey; automated checks alone cannot establish accessibility.

Then test the agent path separately. Can the agent find the right control? Can it distinguish the current state from the desired state? Does it know when the interface has changed? Can it recover from an error without repeating a consequential action? Does the permission layer prevent it from crossing a boundary?

The answers depend on the application and the agent. Record unsupported surfaces and failure cases. Do not treat a more machine-readable interface as permission to bypass the product’s human review or security model.

## Design for access. Govern action.

Agents are becoming another kind of participant in software workflows. That gives product teams a reason to make interfaces clearer and more structured while keeping accessibility’s human purpose intact.

The practical principle is simple: design an accessible path, test it with the people it is meant to serve, and make an agent’s authority explicit. An interface can help more than one actor understand what the system can do. A separate permission model must still determine what each actor may do.

**Accessibility makes the surface legible; authorization governs what an agent may do with it.**

### Further reading

- [Introduction to Web Accessibility — W3C WAI](https://www.w3.org/WAI/fundamentals/accessibility-intro/)
- [Accessibility Principles — W3C WAI](https://www.w3.org/WAI/fundamentals/accessibility-principles/)
- [WCAG 2.2 — W3C Recommendation](https://www.w3.org/TR/WCAG22/)
`;
