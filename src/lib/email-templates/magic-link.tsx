import * as React from 'react'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from '@react-email/components'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
  token?: string | undefined
}

export const MagicLinkEmail = ({
  siteName,
  confirmationUrl,
  token,
}: MagicLinkEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your sign-in code for {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Your sign-in code</Heading>
        <Text style={text}>
          Enter this code on the {siteName} page you already have open. It
          expires shortly, and no new tab is needed.
        </Text>
        {token ? <Text style={code}>{token}</Text> : null}
        <Text style={text}>
          Prefer a link? You can also click the button below to sign in.
        </Text>
        <Button style={button} href={confirmationUrl}>
          Sign In
        </Button>
        <Text style={footer}>
          If you didn't request this code, you can safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default MagicLinkEmail

const main = { backgroundColor: '#FAF7F2', fontFamily: 'Arial, sans-serif' }
const container = { padding: '20px 25px', backgroundColor: '#ffffff' }
const h1 = {
  fontSize: '22px',
  fontWeight: 'bold' as const,
  color: '#2D2D2D',
  margin: '0 0 20px',
}
const text = {
  fontSize: '14px',
  color: '#6B6560',
  lineHeight: '1.5',
  margin: '0 0 25px',
}
const code = {
  fontSize: '32px',
  fontWeight: 'bold' as const,
  letterSpacing: '8px',
  color: '#2F5A43',
  backgroundColor: '#EAF1EC',
  borderRadius: '8px',
  padding: '16px 20px',
  textAlign: 'center' as const,
  margin: '0 0 25px',
}
const button = {
  backgroundColor: '#4F7F63',
  color: '#ffffff',
  fontSize: '14px',
  borderRadius: '8px',
  padding: '12px 20px',
  textDecoration: 'none',
}
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
