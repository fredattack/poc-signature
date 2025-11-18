import React, { useState } from 'react';
import {
  Button,
  Card,
  Badge,
  Avatar,
  IconButton,
  Input,
} from '@signature/ui/components';
import { colors, spacing, typography } from '@signature/ui/theme';

const ComponentsShowcase = () => {
  const [inputValue, setInputValue] = useState('');
  const [emailValue, setEmailValue] = useState('');
  const [errorInput, setErrorInput] = useState('test@example.com');

  const pageStyles: React.CSSProperties = {
    minHeight: '100vh',
    backgroundColor: colors.background.primary,
    padding: `${spacing.xl}px`,
  };

  const sectionStyles: React.CSSProperties = {
    marginBottom: `${spacing['4xl']}px`,
  };

  const titleStyles: React.CSSProperties = {
    fontSize: typography.h1.fontSize,
    fontWeight: typography.h1.fontWeight,
    color: colors.text.primary,
    marginBottom: `${spacing.lg}px`,
    fontFamily: typography.fontFamily.default,
  };

  const subtitleStyles: React.CSSProperties = {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
    color: colors.text.primary,
    marginBottom: `${spacing.md}px`,
    marginTop: `${spacing.xl}px`,
    fontFamily: typography.fontFamily.default,
  };

  const descriptionStyles: React.CSSProperties = {
    fontSize: typography.bodyM.fontSize,
    color: colors.text.secondary,
    marginBottom: `${spacing.lg}px`,
    fontFamily: typography.fontFamily.default,
  };

  const gridStyles: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: `${spacing.md}px`,
    marginBottom: `${spacing.lg}px`,
  };

  const flexRowStyles: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: `${spacing.md}px`,
    alignItems: 'center',
    marginBottom: `${spacing.lg}px`,
  };

  // Icons (using simple emoji placeholders - replace with real icon library)
  const HeartIcon = () => <span style={{ fontSize: 20 }}>❤️</span>;
  const ShareIcon = () => <span style={{ fontSize: 20 }}>📤</span>;
  const CameraIcon = () => <span style={{ fontSize: 20 }}>📷</span>;
  const TrashIcon = () => <span style={{ fontSize: 20 }}>🗑️</span>;
  const EditIcon = () => <span style={{ fontSize: 20 }}>✏️</span>;
  const SettingsIcon = () => <span style={{ fontSize: 20 }}>⚙️</span>;

  return (
    <div style={pageStyles}>
      {/* Header */}
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={titleStyles}>SignatureApp Design System</h1>
        <p style={descriptionStyles}>
          A comprehensive component library built with the Sage Green brand identity.
          All components support light/dark modes and meet WCAG AA accessibility standards.
        </p>

        {/* Buttons Section */}
        <section style={sectionStyles}>
          <h2 style={subtitleStyles}>Buttons</h2>
          <p style={descriptionStyles}>
            Primary buttons use gradient backgrounds, while secondary and outline variants
            provide hierarchy.
          </p>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>Variants</h3>
          <div style={flexRowStyles}>
            <Button variant="primary">Primary Button</Button>
            <Button variant="secondary">Secondary Button</Button>
            <Button variant="outline">Outline Button</Button>
            <Button variant="ghost">Ghost Button</Button>
          </div>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>Sizes</h3>
          <div style={flexRowStyles}>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </div>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>States</h3>
          <div style={flexRowStyles}>
            <Button>Default</Button>
            <Button disabled>Disabled</Button>
          </div>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>With Icons</h3>
          <div style={flexRowStyles}>
            <Button icon={<HeartIcon />}>Save</Button>
            <Button icon={<ShareIcon />} variant="secondary">
              Share
            </Button>
          </div>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>Full Width</h3>
          <Button fullWidth>Full Width Button</Button>
        </section>

        {/* Icon Buttons Section */}
        <section style={sectionStyles}>
          <h2 style={subtitleStyles}>Icon Buttons</h2>
          <p style={descriptionStyles}>
            Circular icon-only buttons for actions and controls.
          </p>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>Variants</h3>
          <div style={flexRowStyles}>
            <IconButton icon={<CameraIcon />} variant="primary" ariaLabel="Camera" />
            <IconButton icon={<HeartIcon />} variant="secondary" ariaLabel="Favorite" />
            <IconButton icon={<ShareIcon />} variant="ghost" ariaLabel="Share" />
          </div>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>Sizes</h3>
          <div style={flexRowStyles}>
            <IconButton icon={<EditIcon />} size="sm" ariaLabel="Edit small" />
            <IconButton icon={<EditIcon />} size="md" ariaLabel="Edit medium" />
            <IconButton icon={<EditIcon />} size="lg" ariaLabel="Edit large" />
          </div>
        </section>

        {/* Cards Section */}
        <section style={sectionStyles}>
          <h2 style={subtitleStyles}>Cards</h2>
          <p style={descriptionStyles}>
            Containers for grouping related content with elevation or outlines.
          </p>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>Variants</h3>
          <div style={gridStyles}>
            <Card variant="elevated">
              <h4 style={{ margin: 0, marginBottom: spacing.sm, color: colors.text.primary }}>
                Elevated Card
              </h4>
              <p style={{ margin: 0, color: colors.text.secondary }}>
                Uses shadow for depth perception.
              </p>
            </Card>

            <Card variant="outlined">
              <h4 style={{ margin: 0, marginBottom: spacing.sm, color: colors.text.primary }}>
                Outlined Card
              </h4>
              <p style={{ margin: 0, color: colors.text.secondary }}>
                Uses border instead of shadow.
              </p>
            </Card>

            <Card variant="filled">
              <h4 style={{ margin: 0, marginBottom: spacing.sm, color: colors.text.primary }}>
                Filled Card
              </h4>
              <p style={{ margin: 0, color: colors.text.secondary }}>
                Uses background color for distinction.
              </p>
            </Card>
          </div>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>Interactive Card</h3>
          <Card onClick={() => alert('Card clicked!')} variant="elevated">
            <div style={{ display: 'flex', gap: spacing.md, alignItems: 'center' }}>
              <Avatar name="John Doe" size="lg" />
              <div>
                <h4 style={{ margin: 0, color: colors.text.primary }}>John Doe</h4>
                <p style={{ margin: 0, color: colors.text.secondary, fontSize: '14px' }}>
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

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>Variants</h3>
          <div style={flexRowStyles}>
            <Badge variant="default">Default</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="error">Error</Badge>
            <Badge variant="info">Info</Badge>
          </div>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>Sizes</h3>
          <div style={flexRowStyles}>
            <Badge size="sm" variant="success">
              Small
            </Badge>
            <Badge size="md" variant="success">
              Medium
            </Badge>
          </div>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>In Context</h3>
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ margin: 0, marginBottom: spacing.xs, color: colors.text.primary }}>
                  Professional Signature
                </h4>
                <p style={{ margin: 0, color: colors.text.secondary, fontSize: '14px' }}>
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

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>Sizes</h3>
          <div style={flexRowStyles}>
            <Avatar name="Alice Smith" size="sm" />
            <Avatar name="Bob Johnson" size="md" />
            <Avatar name="Charlie Brown" size="lg" />
            <Avatar name="Diana Prince" size="xl" />
          </div>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>Variants</h3>
          <div style={flexRowStyles}>
            <Avatar name="Emily Davis" variant="circle" size="lg" />
            <Avatar name="Frank Miller" variant="rounded" size="lg" />
          </div>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>With Images</h3>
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

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>
            Signature Gallery Card
          </h3>
          <div style={{ maxWidth: '300px' }}>
            <Card variant="elevated">
              <div
                style={{
                  width: '100%',
                  aspectRatio: '3/4',
                  backgroundColor: colors.background.secondary,
                  borderRadius: `${spacing.sm}px`,
                  marginBottom: spacing.sm,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '48px',
                }}
              >
                ✍️
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: 0, marginBottom: 4, color: colors.text.primary }}>
                    My Signature
                  </h4>
                  <p style={{ margin: 0, fontSize: '12px', color: colors.text.tertiary }}>
                    Nov 18, 2025
                  </p>
                </div>
                <div style={{ display: 'flex', gap: spacing.xs }}>
                  <IconButton icon={<ShareIcon />} size="sm" variant="ghost" ariaLabel="Share" />
                  <IconButton icon={<TrashIcon />} size="sm" variant="ghost" ariaLabel="Delete" />
                </div>
              </div>
            </Card>
          </div>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>
            User Profile Card
          </h3>
          <Card variant="elevated" style={{ maxWidth: '500px' }}>
            <div style={{ display: 'flex', gap: spacing.lg, alignItems: 'center', marginBottom: spacing.lg }}>
              <Avatar
                name="Sarah Connor"
                imageUrl="https://i.pravatar.cc/150?img=5"
                size="xl"
              />
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0, marginBottom: spacing.xs, color: colors.text.primary }}>
                  Sarah Connor
                </h3>
                <p style={{ margin: 0, color: colors.text.secondary, marginBottom: spacing.sm }}>
                  sarah.connor@example.com
                </p>
                <div style={{ display: 'flex', gap: spacing.xs }}>
                  <Badge variant="success">Premium</Badge>
                  <Badge variant="info">Verified</Badge>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: spacing.sm }}>
              <Button size="sm" fullWidth icon={<EditIcon />}>
                Edit Profile
              </Button>
              <Button size="sm" variant="outline" fullWidth icon={<SettingsIcon />}>
                Settings
              </Button>
            </div>
          </Card>

          <h3 style={{ ...subtitleStyles, fontSize: typography.bodyM.fontSize }}>
            Action Toolbar
          </h3>
          <Card variant="filled">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: spacing.sm }}>
                <IconButton icon={<CameraIcon />} variant="secondary" ariaLabel="Camera" />
                <IconButton icon={<EditIcon />} variant="secondary" ariaLabel="Edit" />
                <IconButton icon={<ShareIcon />} variant="secondary" ariaLabel="Share" />
              </div>
              <Button>Save Changes</Button>
            </div>
          </Card>
        </section>

        {/* Color Palette Preview */}
        <section style={sectionStyles}>
          <h2 style={subtitleStyles}>Color Palette</h2>
          <p style={descriptionStyles}>
            The Sage Green brand identity with warm, organic tones.
          </p>

          <div style={gridStyles}>
            <Card variant="outlined">
              <div
                style={{
                  width: '100%',
                  height: '80px',
                  backgroundColor: colors.primary[500],
                  borderRadius: `${spacing.sm}px`,
                  marginBottom: spacing.sm,
                }}
              />
              <h4 style={{ margin: 0, fontSize: '14px', color: colors.text.primary }}>
                Primary
              </h4>
              <p style={{ margin: 0, fontSize: '12px', color: colors.text.secondary }}>
                Sage Green #8A9A5B
              </p>
            </Card>

            <Card variant="outlined">
              <div
                style={{
                  width: '100%',
                  height: '80px',
                  backgroundColor: colors.secondary[400],
                  borderRadius: `${spacing.sm}px`,
                  marginBottom: spacing.sm,
                }}
              />
              <h4 style={{ margin: 0, fontSize: '14px', color: colors.text.primary }}>
                Secondary
              </h4>
              <p style={{ margin: 0, fontSize: '12px', color: colors.text.secondary }}>
                Warm Beige #D4C5B1
              </p>
            </Card>

            <Card variant="outlined">
              <div
                style={{
                  width: '100%',
                  height: '80px',
                  backgroundColor: colors.accent[400],
                  borderRadius: `${spacing.sm}px`,
                  marginBottom: spacing.sm,
                }}
              />
              <h4 style={{ margin: 0, fontSize: '14px', color: colors.text.primary }}>
                Accent
              </h4>
              <p style={{ margin: 0, fontSize: '12px', color: colors.text.secondary }}>
                Water Green #A8C3BC
              </p>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ComponentsShowcase;
