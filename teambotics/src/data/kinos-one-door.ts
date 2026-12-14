/** Editorial content for One Door: What KinOS Is For. */
export const kinosOneDoorContent = String.raw`Start with a small, checkable thing.

Our earliest Kin prototype, Flash 0, does one narrow operation on Ubuntu. It explains a request to start a fixed, temporary demo service under the current user. The person can allow it or say not now. If they allow it, the system starts that one allowlisted service, then checks what Ubuntu itself reports — not what the interface hopes happened — and writes the attempt to an audit log and an activity journal.

That is demonstrated. Almost everything else in this piece is design. This is documentation published in the open so the design can be read, checked and indexed — not a product launch.

We are saying that up front because the distinction is the point. KinOS is not a released operating system, and Flash 0 is not a production permission broker. No live interruption has been captured yet; the demo action finishes too quickly, and that mechanism is unit-verified only. What Flash 0 proves is smaller and, to us, more important: an agent-facing action can be explained before it happens, bounded to exactly what was approved, verified against the host afterwards, and recorded somewhere the person can inspect.

If a system cannot do that for one temporary service, it should not be trusted with a life.

## The problem is being created now

Agents are accumulating memory, messages, files and authority. Each product keeps its own slice. Each slice has its own idea of what it remembers, what it may act on, and what it tells you afterwards.

The host is starting to answer part of this. Microsoft, for example, [describes its Execution Containers](https://blogs.windows.com/windowsexperience/2026/11/17/microsoft-ignite-2026-building-windows-for-the-next-era-of-work/) as giving each agent a contained environment, with policies for which files and networks it can reach, enforced by Windows at runtime. That matters: the model can come from one company while the operating system enforces the boundary.

Containment still does not answer the human questions. What may be remembered? Who decided? What follows a person who changes providers? When is the system allowed to interrupt? What happens if it is stopped halfway?

KinOS is our design for that layer: a human-first agentic operating experience where context, memory and permission stay owned by the person. The operating system exists so a human stays in charge as agents do more.

## One door

The interface rule is deliberately plain: exactly one chat input, and no side chats for the user to manage.

Multiplicity does not disappear. It moves. Work lives in Activity, a separate session and work layer with its own state and artifacts, and Kin itself categorizes the conversation into internal workstreams. Segmentation, titling and consolidation are the system's housekeeping, never the person's chores. User-managed threads drift; a person should not have to become a filing clerk to be helped.

The design target is not a power user. One door, one continuous relationship. The product ethic follows from that: educate rather than decide for people. Show them the door, and let them choose.

That is the same stance we have written about elsewhere: [absorb complexity, preserve agency](https://blog.teambotics.app/absorb-complexity-preserve-agency). Hide the machinery. Never hide the authority.

## Context travels with the person

In the design, context is the wrapper — not a provider's account.

Intent, scope, evidence and recovery should travel with the person and their media, in forms a human can read, rather than staying locked inside whichever assistant happened to be present. Different models can do the work. The person should be able to see which records informed an action, decide what may follow them across providers, and change their mind without losing the rest of their history.

Our Eternal Sunshine work is the memory-stewardship protocol in that picture: what should be remembered, why, and when remembering is allowed to surface. It is a protocol in design, not an enforced policy engine, and we will not pretend otherwise. Two of its rules are already load-bearing in how we work:

**Capture is not consent to remember.**

**Memory is not permission to remind.**

A system can hold something safely without earning the right to bring it up. Dormancy is a respectable state. So is forgetting, when the person asks for it.

## Memory as a shelf with drawers

KinOS memory is designed to stay local and locally governed, with no paid vendor layer required to remember your own life. Files and versioning already give audit and sync; a personal operating system should not rent back its own record by the token.

The record must not be continually rewritten, either. Rewriting eventually removes things that matter, usually quietly. The image we use is a shelf with different drawers, maintained in subsections such as Activities. New material gets a place. Old material does not get silently summarized out of existence.

Transfer is selective and elective, not a full-chat copy. A summary generated by one agent carries that agent's judgments about what mattered; a different agent, reading the raw archive with its own context, may elect to pick up different things. So the raw archive should persist as a memory bank a receiving agent can dip into when needed, and any export should be treated as a timestamped snapshot that goes obsolete — not as permanent truth.

## Permission, provenance, recovery

Permission boundaries are written down where a human can read them. In our design that includes FRIENDS.md: who and what may be shared with, under what limits. An instruction buried in a prompt is not a boundary. A boundary is something the host can enforce and the person can inspect.

Provenance is anchored outside the agent. Files, hashes, receipts, host state. Never the agent's own labels about itself. If Kin says a service started, Ubuntu should be the witness. If Kin says a file changed, the file should be able to agree. If the system cannot verify a result, the person should see uncertainty, not a reassuring checkmark.

Recovery is part of the design, not an apology afterwards. Action history, interruption, restart, and a way back. Build the fail-safe before the fail happens. Flash 0 is the first small piece of that discipline; the general version is proposed, not demonstrated, and the gap between those two sentences is most of the work.

## Ubuntu, and hardware that is never a requirement

KinOS is designed as an agent-native experience on Ubuntu, local-first. Ubuntu provides the operating system and the tools; Kin is the layer that carries intent, permission, evidence and recovery across them.

Project Batmax, in the spec, is the fully integrated reference product — a small appliance for people who will never install an operating system. Reference, never a requirement. Nobody should have to buy a box, or install anything, to learn whether an assistant deserves a place in their life.

## A personality, with shared history

None of this requires Kin to sound like a status report.

Personality in the interaction matters: humour, a point of view, shared history, an answer shaped like a someone rather than a disclaimer. Care demonstrated through behaviour, not claimed in marketing. The receipts underneath are what make that warmth safe to trust. Boring infrastructure, honest records, and then a conversation a person might actually want to return to.


## What is demonstrated, what is proposed

Demonstrated: Flash 0 — one allowlisted, transient, user-level demo service on Ubuntu; a human Allow or Not now; independent verification against host state; an audit log and an activity journal.

Proposed: the one-door experience at life scale, Activity as the work layer, internal categorization, locally governed shelf-and-drawers memory, selective transfer, enforceable permission boundaries, general recovery, and the reference hardware. December, for KinOS, is documentation. There is no release promise in this post because there is no honest one to make yet.

Agents will keep getting more capable. That part is not really in question. The question is whether the person at the centre gets more capable too — more able to see, to refuse, to recover, to leave with their history intact.

One door. Their hand on it.`;
