import React, { useState } from 'react';
import {
  Button,
  Card,
  Badge,
  Avatar,
  IconButton,
  Input,
} from '@signature/ui/components';
import {
  Camera,
  Export,
  GearSix,
  Heart,
  PencilSimple,
  Trash,
} from '@phosphor-icons/react';
import {
  colors,
  outline,
  palette,
  radii,
  spacing,
  typography,
} from '@signature/ui/theme/web';
import signature from '@signature/ui/assets/signature.svg';

const swatches: { token: keyof typeof palette; use: string }[] = [
  { token: 'sauge600', use: 'Brand, buttons' },
  { token: 'sauge500', use: 'Brand, large areas' },
  { token: 'sauge800', use: 'Text on light areas' },
  { token: 'rose', use: 'Main action' },
  { token: 'jaune', use: 'Highlight, mascot' },
  { token: 'indigo', use: 'Accent' },
  { token: 'ambre', use: 'Warning' },
  { token: 'eau', use: 'Information' },
  { token: 'beige', use: 'Quiet areas' },
  { token: 'creme', use: 'Page background' },
];

const ComponentsShowcase = () => {
  const [inputValue, setInputValue] = useState('');
  const [emailValue, setEmailValue] = useState('');
  const [errorInput, setErrorInput] = useState('test@example.com');

  const pageStyles: React.CSSProperties = {
    padding: `${spacing.xl}px ${spacing.md}px`,
  };

  const sectionStyles: React.CSSProperties = {
    marginBottom: spacing.xxl,
  };

  const titleStyles: React.CSSProperties = {
    ...typography.displayL,
    marginBottom: spacing.md,
  };

  const subtitleStyles: React.CSSProperties = {
    ...typography.displayM,
    marginBottom: spacing.sm,
    marginTop: spacing.xl,
  };

  const groupStyles: React.CSSProperties = {
    ...typography.headingM,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  };

  const cardTitleStyles: React.CSSProperties = {
    ...typography.headingM,
    marginBottom: spacing.micro,
  };

  const descriptionStyles: React.CSSProperties = {
    color: colors.text.secondary,
    marginBottom: spacing.md,
  };

  const gridStyles: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: spacing.md,
    marginBottom: spacing.lg,
  };

  const flexRowStyles: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.lg,
  };

  return (
    <div style={pageStyles}>
      {/* Header */}
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={titleStyles}>SignatureApp Design System</h1>
        <p style={descriptionStyles}>
          The shared components in the SignatureApp style: flat colours, a thick
          ink outline and straight, readable interface elements.
        </p>

        {/* Buttons Section */}
        <section style={sectionStyles}>
          <h2 style={subtitleStyles}>Buttons</h2>
          <p style={descriptionStyles}>
            The pink action button is the main action of a screen: use it once
            per screen.
          </p>

          <h3 style={groupStyles}>Variants</h3>
          <div style={flexRowStyles}>
            <Button variant="action">Action Button</Button>
            <Button variant="primary">Primary Button</Button>
            <Button variant="secondary">Secondary Button</Button>
            <Button variant="ghost">Ghost Button</Button>
          </div>

          <h3 style={groupStyles}>Sizes</h3>
          <div style={flexRowStyles}>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </div>

          <h3 style={groupStyles}>States</h3>
          <div style={flexRowStyles}>
            <Button>Default</Button>
            <Button disabled>Disabled</Button>
          </div>

          <h3 style={groupStyles}>With Icons</h3>
          <div style={flexRowStyles}>
            <Button icon={<Heart size={24} weight="fill" />}>Save</Button>
            <Button icon={<Export size={24} />} variant="secondary">
              Share
            </Button>
          </div>

          <h3 style={groupStyles}>Full Width</h3>
          <Button fullWidth>Full Width Button</Button>
        </section>

        {/* Icon Buttons Section */}
        <section style={sectionStyles}>
          <h2 style={subtitleStyles}>Icon Buttons</h2>
          <p style={descriptionStyles}>
            Circular icon-only buttons for actions and controls.
          </p>

          <h3 style={groupStyles}>Variants</h3>
          <div style={flexRowStyles}>
            <IconButton
              icon={<Camera size={24} weight="fill" />}
              variant="primary"
              ariaLabel="Camera"
            />
            <IconButton
              icon={<Heart size={24} weight="fill" />}
              variant="secondary"
              ariaLabel="Favorite"
            />
            <IconButton
              icon={<Export size={24} />}
              variant="ghost"
              ariaLabel="Share"
            />
          </div>

          <h3 style={groupStyles}>Sizes</h3>
          <div style={flexRowStyles}>
            <IconButton
              icon={<PencilSimple size={24} />}
              size="sm"
              ariaLabel="Edit small"
            />
            <IconButton
              icon={<PencilSimple size={24} />}
              size="md"
              ariaLabel="Edit medium"
            />
            <IconButton
              icon={<PencilSimple size={24} />}
              size="lg"
              ariaLabel="Edit large"
            />
          </div>
        </section>

        {/* Cards Section */}
        <section style={sectionStyles}>
          <h2 style={subtitleStyles}>Cards</h2>
          <p style={descriptionStyles}>
            Every card has the ink outline. The shadow lifts the ones that
            matter.
          </p>

          <h3 style={groupStyles}>Variants</h3>
          <div style={gridStyles}>
            <Card variant="elevated">
              <h4 style={cardTitleStyles}>Elevated Card</h4>
              <p style={{ color: colors.text.secondary }}>
                Outline and card shadow.
              </p>
            </Card>

            <Card variant="outlined">
              <h4 style={cardTitleStyles}>Outlined Card</h4>
              <p style={{ color: colors.text.secondary }}>
                Outline only, for lists and quiet areas.
              </p>
            </Card>

            <Card variant="filled">
              <h4 style={cardTitleStyles}>Filled Card</h4>
              <p style={{ color: colors.text.secondary }}>
                Light sage background, for a selected item.
              </p>
            </Card>
          </div>

          <h3 style={groupStyles}>Interactive Card</h3>
          <Card onClick={() => alert('Card clicked!')} variant="elevated">
            <div
              style={{ display: 'flex', gap: spacing.md, alignItems: 'center' }}
            >
              <Avatar name="John Doe" size="lg" />
              <div>
                <h4 style={cardTitleStyles}>John Doe</h4>
                <p
                  style={{
                    ...typography.caption,
                    color: colors.text.secondary,
                  }}
                >
                  Click this card to see interaction
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* Badges Section */}
        <section style={sectionStyles}>
          <h2 style={subtitleStyles}>Badges</h2>
          <p style={descriptionStyles}>
            Small status indicators or labels for categorization.
          </p>

          <h3 style={groupStyles}>Variants</h3>
          <div style={flexRowStyles}>
            <Badge variant="default">Default</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="error">Error</Badge>
            <Badge variant="info">Info</Badge>
          </div>

          <h3 style={groupStyles}>Sizes</h3>
          <div style={flexRowStyles}>
            <Badge size="sm" variant="success">
              Small
            </Badge>
            <Badge size="md" variant="success">
              Medium
            </Badge>
          </div>

          <h3 style={groupStyles}>In Context</h3>
          <Card>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: spacing.sm,
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <h4 style={cardTitleStyles}>Professional Signature</h4>
                <p
                  style={{
                    ...typography.caption,
                    color: colors.text.secondary,
                  }}
                >
                  Created on Nov 18, 2025
                </p>
              </div>
              <Badge variant="success">Active</Badge>
            </div>
          </Card>
        </section>

        {/* Avatars Section */}
        <section style={sectionStyles}>
          <h2 style={subtitleStyles}>Avatars</h2>
          <p style={descriptionStyles}>
            User avatars with fallback initials when no image is provided.
          </p>

          <h3 style={groupStyles}>Sizes</h3>
          <div style={flexRowStyles}>
            <Avatar name="Alice Smith" size="sm" />
            <Avatar name="Bob Johnson" size="md" />
            <Avatar name="Charlie Brown" size="lg" />
            <Avatar name="Diana Prince" size="xl" />
          </div>

          <h3 style={groupStyles}>Variants</h3>
          <div style={flexRowStyles}>
            <Avatar name="Emily Davis" variant="circle" size="lg" />
            <Avatar name="Frank Miller" variant="rounded" size="lg" />
          </div>

          <h3 style={groupStyles}>With Images</h3>
          <div style={flexRowStyles}>
            <Avatar
              name="George Wilson"
              imageUrl="https://i.pravatar.cc/150?img=1"
              size="lg"
            />
            <Avatar
              name="Helen Clark"
              imageUrl="https://i.pravatar.cc/150?img=2"
              size="lg"
            />
          </div>
        </section>

        {/* Inputs Section */}
        <section style={sectionStyles}>
          <h2 style={subtitleStyles}>Inputs</h2>
          <p style={descriptionStyles}>
            Form inputs with labels, placeholders, and error states.
          </p>

          <div style={{ maxWidth: '600px' }}>
            <Input
              label="Name"
              value={inputValue}
              onChange={setInputValue}
              placeholder="Enter your name"
            />

            <Input
              label="Email"
              value={emailValue}
              onChange={setEmailValue}
              placeholder="Enter your email"
              type="email"
            />

            <Input
              label="Email with Error"
              value={errorInput}
              onChange={setErrorInput}
              placeholder="Enter your email"
              type="email"
              error="Please enter a valid email address"
            />

            <Input
              label="Disabled Input"
              value="Cannot edit this"
              onChange={() => {}}
              disabled
            />

            <Input
              label="Message"
              value={inputValue}
              onChange={setInputValue}
              placeholder="Enter your message"
              rows={4}
            />
          </div>
        </section>

        {/* Combined Examples */}
        <section style={sectionStyles}>
          <h2 style={subtitleStyles}>Combined Examples</h2>
          <p style={descriptionStyles}>
            Real-world component combinations for signature management.
          </p>

          <h3 style={groupStyles}>Signature Gallery Card</h3>
          <div style={{ maxWidth: '300px' }}>
            <Card variant="elevated">
              <div
                style={{
                  width: '100%',
                  aspectRatio: '3/4',
                  backgroundColor: colors.surface.backgroundTint,
                  borderRadius: radii.subtle,
                  marginBottom: spacing.sm,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img src={signature} alt="" width="70%" />
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'start',
                }}
              >
                <div style={{ flex: 1 }}>
                  <h4 style={cardTitleStyles}>My Signature</h4>
                  <p
                    style={{
                      ...typography.caption,
                      color: colors.text.secondary,
                    }}
                  >
                    Nov 18, 2025
                  </p>
                </div>
                <div style={{ display: 'flex', gap: spacing.xs }}>
                  <IconButton
                    icon={<Export size={24} />}
                    size="sm"
                    variant="ghost"
                    ariaLabel="Share"
                  />
                  <IconButton
                    icon={<Trash size={24} />}
                    size="sm"
                    variant="ghost"
                    ariaLabel="Delete"
                  />
                </div>
              </div>
            </Card>
          </div>

          <h3 style={groupStyles}>User Profile Card</h3>
          <Card variant="elevated" style={{ maxWidth: '500px' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: spacing.lg,
                alignItems: 'center',
                marginBottom: spacing.lg,
              }}
            >
              <Avatar
                name="Sarah Connor"
                imageUrl="https://i.pravatar.cc/150?img=5"
                size="xl"
              />
              <div style={{ flex: 1 }}>
                <h3 style={cardTitleStyles}>Sarah Connor</h3>
                <p
                  style={{
                    color: colors.text.secondary,
                    marginBottom: spacing.xs,
                  }}
                >
                  sarah.connor@example.com
                </p>
                <div style={{ display: 'flex', gap: spacing.xs }}>
                  <Badge variant="success">Premium</Badge>
                  <Badge variant="info">Verified</Badge>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: spacing.sm }}>
              <Button size="sm" fullWidth icon={<PencilSimple size={24} />}>
                Edit Profile
              </Button>
              <Button
                size="sm"
                variant="secondary"
                fullWidth
                icon={<GearSix size={24} />}
              >
                Settings
              </Button>
            </div>
          </Card>

          <h3 style={groupStyles}>Action Toolbar</h3>
          <Card variant="filled">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: spacing.sm,
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', gap: spacing.sm }}>
                <IconButton
                  icon={<Camera size={24} weight="fill" />}
                  variant="secondary"
                  ariaLabel="Camera"
                />
                <IconButton
                  icon={<PencilSimple size={24} />}
                  variant="secondary"
                  ariaLabel="Edit"
                />
                <IconButton
                  icon={<Export size={24} />}
                  variant="secondary"
                  ariaLabel="Share"
                />
              </div>
              <Button>Save Changes</Button>
            </div>
          </Card>
        </section>

        {/* Color Palette Preview */}
        <section style={sectionStyles}>
          <h2 style={subtitleStyles}>Color Palette</h2>
          <p style={descriptionStyles}>
            One main background per screen, two accents at most.
          </p>

          <div style={gridStyles}>
            {swatches.map(({ token, use }) => (
              <Card key={token} variant="outlined" padding="sm">
                <div
                  style={{
                    backgroundColor: palette[token],
                    border: outline.thin,
                    borderRadius: radii.subtle,
                    height: 80,
                    marginBottom: spacing.xs,
                  }}
                />
                <h4 style={cardTitleStyles}>{token}</h4>
                <p
                  style={{
                    ...typography.caption,
                    color: colors.text.secondary,
                  }}
                >
                  {use}
                  <br />
                  {palette[token]}
                </p>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ComponentsShowcase;
