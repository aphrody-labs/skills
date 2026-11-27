# Discord Components V2 — Recipes, Embed Migration, Troubleshooting, and Interaction Handlers

## Beautiful Layout Recipes

### Clean info card

```js
new ContainerBuilder()
  .setAccentColor(0x5865F2)
  .addTextDisplayComponents(
    new TextDisplayBuilder().setContent('# Server Rules\nPlease read carefully.'),
  )
  .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small))
  .addTextDisplayComponents(
    new TextDisplayBuilder().setContent('1. Be respectful\n2. No spam\n3. Follow Discord ToS'),
  )
  .addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('rules:accept').setLabel('I Agree').setStyle(ButtonStyle.Success),
    ),
  );
```

### Feature highlight with thumbnail

```js
new ContainerBuilder()
  .setAccentColor(0x57F287)
  .addSectionComponents(
    new SectionBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent('## New Dashboard'),
        new TextDisplayBuilder().setContent('Real-time stats, role management, and analytics in one place.'),
      )
      .setThumbnailAccessory(new ThumbnailBuilder().setURL('attachment://dashboard.png').setDescription('Dashboard preview')),
  )
  .addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('dashboard:open').setLabel('Open Dashboard').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setLabel('Changelog').setURL('https://example.com/changelog').setStyle(ButtonStyle.Link),
    ),
  );
```

Pass `files: [new AttachmentBuilder(buffer, { name: 'dashboard.png' })]` alongside the components.

### Multi-section dashboard-style message

```js
new ContainerBuilder()
  .setAccentColor(0x5865F2)
  .addTextDisplayComponents(new TextDisplayBuilder().setContent('# Control Panel'))
  .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small))
  .addSectionComponents(
    new SectionBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent('**Status**'),
        new TextDisplayBuilder().setContent('🟢 All systems operational\n👥 1,284 members\n📈 42 joins today'),
      )
      .setButtonAccessory(
        new ButtonBuilder().setCustomId('status:refresh').setLabel('Refresh').setStyle(ButtonStyle.Secondary),
      ),
  )
  .addSeparatorComponents(new SeparatorBuilder().setDivider(false).setSpacing(SeparatorSpacingSize.Large))
  .addSectionComponents(
    new SectionBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent('**Actions**'),
        new TextDisplayBuilder().setContent('Moderate, announce, or configure the server.'),
      )
      .setButtonAccessory(
        new ButtonBuilder().setCustomId('panel:settings').setLabel('Settings').setStyle(ButtonStyle.Secondary),
      ),
  )
  .addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('panel:announce').setLabel('Announce').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('panel:moderate').setLabel('Moderate').setStyle(ButtonStyle.Danger),
    ),
  );
```

### Image-led announcement

Keep the text to 2–3 short lines so the image stays the focus. The banner is a MediaGallery item — remember to upload it.

```js
new ContainerBuilder()
  .setAccentColor(0xFEE75C)
  .addMediaGalleryComponents(
    new MediaGalleryBuilder().addItems(
      new MediaGalleryItemBuilder().setURL('attachment://event-banner.png').setDescription('Summer event banner'),
    ),
  )
  .addTextDisplayComponents(
    new TextDisplayBuilder().setContent('# Summer Event\nJoin us **Friday at 8 PM** for the launch stream.'),
  )
  .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small))
  .addTextDisplayComponents(
    new TextDisplayBuilder().setContent('-# Participation is optional · Times shown in UTC'),
  );
```

`-#` is subtext — perfect for fine print without competing with the headline.

### Ephemeral confirmation / error

Reuse one helper with an accent + title + message instead of writing two layouts.

```js
const status = (type, text) => new ContainerBuilder()
  .setAccentColor(type === 'error' ? 0xED4245 : 0x57F287)
  .addTextDisplayComponents(
    new TextDisplayBuilder().setContent(`### ${type === 'error' ? 'Something went wrong' : 'Done'}\n${text}`),
  );

await interaction.reply({
  components: [status('error', 'You do not have permission to do that.')],
  flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
});
```

Keep ephemeral replies to a single Container — no separators, no action rows unless you need a follow-up button.

### Confirmation prompt

Put the destructive action last and style it `Danger`.

```js
new ContainerBuilder()
  .setAccentColor(0xFEE75C)
  .addTextDisplayComponents(
    new TextDisplayBuilder().setContent('## Delete 47 messages?'),
    new TextDisplayBuilder().setContent('This cannot be undone.'),
  )
  .addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('purge:cancel').setLabel('Cancel').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('purge:confirm').setLabel('Delete').setStyle(ButtonStyle.Danger),
    ),
  );
```

### Compact list

For changelogs, leaderboards, and status lists: bold the label, keep each entry on one line, use `-#` for metadata.

```js
new TextDisplayBuilder().setContent([
  '### Recent Deploys',
  '**v2.4.0** — `main` · 2 hours ago',
  '**v2.3.2** — fix cache invalidation · yesterday',
  '-# Showing the last 2 of 18 deploys',
].join('\n'))
```

## Design Principles for Appealing Messages

1. **Hierarchy** – Start with a clear `#` or `##` title inside a TextDisplay. Use Sections for key features.
2. **Whitespace** – Insert Separators between logical blocks. Prefer Small + divider for most cases; Large without a divider between major regions.
3. **Accent color** – One accent per Container. Match the emotion (blurple = neutral/info, green = success, red = danger, yellow = attention). Two accents in one message reads as a bug.
4. **Scannability** – Short paragraphs, bullet lists, bold key terms. Avoid walls of text.
5. **Action placement** – Primary actions at the bottom in an ActionRow. Secondary actions can live in Section accessories.
6. **Consistency** – Reuse the same accent, separator style, and button styles across a bot’s UI.
7. **Accessibility** – Always set `description` / alt text on thumbnails and media items.
8. **Custom IDs** – Namespace them (`module:action:id`) so interaction handlers stay clean.
9. **Limits awareness** – Count nested components. Prefer a few well-structured Containers over many tiny ones.
10. **No classic embeds** – Do not mix. Convert old embed designs into Container + TextDisplay + Section patterns.

## Migrating From Embeds

| Classic embed field | V2 replacement |
| --- | --- |
| `title` | TextDisplay with `#` or `##` heading |
| `description` | TextDisplay body |
| `fields[]` (inline) | Multiple TextDisplays, or Sections for icon + text |
| `fields[]` (name + value) | `**Name**\ntext` in one TextDisplay per field |
| `color` | `ContainerBuilder.setAccentColor()` |
| `thumbnail` | `SectionBuilder.setThumbnailAccessory()` |
| `image` | `MediaGalleryBuilder` with one item |
| `footer.iconURL` | Thumbnail or emoji in the text |
| `footer.text` | `-# footer text` subtext line |
| `author` | TextDisplay with bold name, avatar gallery if needed |
| `timestamp` | `<t:UNIX:R>` inside the text |
| `url` (title link) | ``[Title](url)`` markdown |

Two structural differences matter: embeds are flat (V2 is nested, so anything visually grouped becomes one Container), and there is no footer/field chrome (you build it with markdown and separators).

```js
// Before — classic embed
await channel.send({
  embeds: [{
    color: 0x5865F2,
    title: 'Server Rules',
    description: 'Please read carefully.',
    fields: [{ name: '1.', value: 'Be respectful' }, { name: '2.', value: 'No spam' }],
    footer: { text: 'Updated 2026' },
    thumbnail: { url: 'https://example.com/icon.png' },
  }],
  components: [new ActionRowBuilder().addComponents(acceptButton)],
});

// After — Components V2
await channel.send({
  flags: MessageFlags.IsComponentsV2,
  components: [
    new ContainerBuilder()
      .setAccentColor(0x5865F2)
      .addSectionComponents(
        new SectionBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent('# Server Rules'),
            new TextDisplayBuilder().setContent('Please read carefully.'),
          )
          .setThumbnailAccessory(
            new ThumbnailBuilder().setURL('https://example.com/icon.png').setDescription('Server icon'),
          ),
      )
      .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small))
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent('**1.** Be respectful\n**2.** No spam'),
        new TextDisplayBuilder().setContent('-# Updated 2026'),
      )
      .addActionRowComponents(new ActionRowBuilder().addComponents(acceptButton)),
  ],
});
```

Keep classic embeds only when you need webhook messages authored by other tools, `poll`, stickers, or compatibility with discord.js < 14.19. Mixing both in one message is not possible.

## Troubleshooting

| Error / symptom | Cause | Fix |
| --- | --- | --- |
| `Invalid Form Body … components.0` | Flag missing, or a top-level type V2 does not allow (e.g. a bare button) | Set `flags: MessageFlags.IsComponentsV2`; wrap buttons in `ActionRowBuilder` |
| `Cannot send content/embeds with Components V2` | `content`, `embeds`, `poll`, or `stickers` in the payload | Delete those fields; move text into `TextDisplayBuilder` |
| Message renders but text is invisible | Text sent via `content` | Move it into a TextDisplay inside a Container |
| Attachment missing from the message | Uploaded but unreferenced | Reference it as `attachment://<name>` in File/Thumbnail/MediaGallery |
| `Invalid string length` / 4000-char error | TextDisplays sum beyond 4,000 chars | Split into multiple messages or shorten |
| `Too many components` | More than 40 nested components | Group into fewer Sections; drop redundant separators |
| Section invalid | Zero or two accessories | Use exactly one of `setThumbnailAccessory` / `setButtonAccessory` |
| `custom_id` error on a button | `Link`/`Premium` button with a customId, or a normal button without one | Link → `setURL`, Premium → `setSKUId`, others → `setCustomId` |
| Edit throws when clearing old components | Trying to remove the V2 flag | You cannot. Send a fresh message instead of downgrading |
| Accent color ignored | Color passed as a string | Pass `0xRRGGBB` number |
| `X is not a constructor` | discord.js < 14.19 | `npm install discord.js@latest`, then `npm ls discord.js` |

## Interaction Handling

Route by custom ID prefix so one listener stays readable. Design the handler to acknowledge promptly, validate permissions and current state on the server, and return a message state that explains what happened.

```js
client.on('interactionCreate', async (interaction) => {
  if (!interaction.isButton() && !interaction.isAnySelectMenu()) return;

  const [module, action, resourceId] = interaction.customId.split(':');

  if (module === 'rules' && action === 'accept') {
    // Validate the user / guild context before applying the change.
    await interaction.reply({
      components: [buildNotice('success', 'Rules accepted', 'You can now access the member channels.')],
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
    });
    return;
  }

  if (module === 'status' && action === 'refresh') {
    await interaction.deferUpdate();
    try {
      const status = await loadStatus();
      await interaction.editReply({ components: [buildStatusPanel(status)] });
    } catch {
      await interaction.followUp({
        components: [buildNotice('error', 'Could not refresh', 'Please try again in a moment.')],
        flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      });
    }
  }

  if (module === 'ticket' && action === 'close') {
    await interaction.deferReply({ flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral });
    const allowed = await canCloseTicket(interaction.user.id, resourceId);
    if (!allowed) {
      await interaction.editReply({
        components: [buildNotice('error', 'Ticket unchanged', 'You do not have permission to close this ticket.')],
      });
      return;
    }
    await closeTicket(resourceId);
    await interaction.editReply({
      components: [buildNotice('success', 'Ticket closed', 'The conversation is now archived.')],
    });
  }
});
```

- `interaction.update()` keeps the existing flags — do not pass the flag again to "add" it.
- `deferUpdate()` acknowledges a component interaction without showing a loading reply, then `editReply()` updates the source message.
- `deferReply({ flags: MessageFlags.Ephemeral })` is appropriate when the response is private. The defer call sets the response visibility; the follow-up edit should preserve that response rather than trying to change its visibility.
- Ephemeral replies are a **new** message; the original stays public.
- Modals are not V2 — `ModalBuilder` still uses classic components.

The snippet illustrates the flow, not a complete production router. Handle unknown IDs explicitly, make permission checks against current data, and avoid exposing exception details to users. Log diagnostic detail server-side while returning a short recovery-oriented message.
