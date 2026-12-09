import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Booking } from './Booking'
import { allPackages, packageGroups, peso } from '../content/packages'

const form = () => screen.getByRole('form', { name: 'Booking inquiry' })

/** Fill the form like a visitor, then wait long enough to pass the "too fast" spam check. */
function fillIn() {
  const change = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
  change('Your name', 'Maria Santos')
  change('Mobile number', '0917 123 4567')
  change('Event type', 'Wedding')
  change('Event date', '2030-01-15')
  change('Package', 'standard-1')
  change('Venue and town', 'Bindoy plaza')
  fireEvent.click(screen.getByRole('checkbox', { name: /CLS may use my details/ }))
  const now = Date.now()
  vi.spyOn(Date, 'now').mockReturnValue(now + 60_000)
}

const replyWith = (body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { status: 200 }))

describe('Book CLS', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('has every field with a visible label', () => {
    render(<Booking />)
    for (const label of ['Your name', 'Mobile number', 'Event type', 'Event date', 'Package', 'Venue and town', 'Message']) {
      expect(screen.getByLabelText(label)).toBeInTheDocument()
    }
  })

  it('asks which package, from the CLS price list, instead of the crowd size', () => {
    render(<Booking />)
    expect(screen.queryByLabelText('Crowd size')).not.toBeInTheDocument()
    const select = screen.getByLabelText('Package')
    expect(select).toBeRequired()
    expect(within(select).getByRole('option', { name: 'Not sure yet, help me choose' })).toHaveValue('not-sure')
    const groups = within(select).getAllByRole('group')
    expect(groups.map((g) => g.getAttribute('label'))).toEqual(packageGroups.map((g) => g.label))
    for (const p of allPackages) {
      expect(within(select).getByRole('option', { name: `${p.name} · ${peso(p.price)}` })).toHaveValue(p.id)
    }
  })

  it('asks for privacy consent, never pre-ticked (RA 10173)', () => {
    render(<Booking />)
    const consent = screen.getByRole('checkbox', { name: /CLS may use my details/ })
    expect(consent).not.toBeChecked()
    expect(consent).toBeRequired()
  })

  it('explains how CLS uses the details (privacy notice)', () => {
    render(<Booking />)
    const notice = screen.getByText('How CLS uses your details').closest('details')
    expect(notice).toBeInTheDocument()
    expect(within(notice as HTMLElement).getByText(/Only CLS/)).toBeInTheDocument()
  })

  it("shows CLS's real Messenger, Call, SMS and Email links next to the form", () => {
    render(<Booking />)
    for (const name of [/Messenger/, /Call/, /SMS/, /Email/]) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href')
    }
    expect(screen.queryByText(/coming soon/)).not.toBeInTheDocument()
  })

  it('shows what to fix under each field, moves focus to the first one, and sends nothing', () => {
    vi.stubEnv('VITE_WEB3FORMS_KEY', 'test-key')
    const fetcher = replyWith({ success: true })
    vi.stubGlobal('fetch', fetcher)
    render(<Booking />)
    fireEvent.submit(form())
    const name = screen.getByLabelText('Your name')
    expect(name).toHaveAttribute('aria-invalid', 'true')
    expect(name).toHaveAccessibleDescription(/at least 2/)
    expect(screen.getByLabelText('Mobile number')).toHaveAccessibleDescription(/mobile number/)
    expect(screen.getByRole('checkbox', { name: /CLS may use my details/ })).toHaveAccessibleDescription(/agree/)
    expect(name).toHaveFocus()
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('sends a good inquiry, says thank you, and clears the form', async () => {
    vi.stubEnv('VITE_WEB3FORMS_KEY', 'test-key')
    const fetcher = replyWith({ success: true })
    vi.stubGlobal('fetch', fetcher)
    render(<Booking />)
    fillIn()
    fireEvent.submit(form())
    expect(screen.getByRole('button', { name: /Sending/ })).toBeDisabled()
    expect(await screen.findByRole('status')).toHaveTextContent(/Thank you/)
    expect(fetcher).toHaveBeenCalledTimes(1)
    expect(screen.getByLabelText('Your name')).toHaveValue('')
  })

  it('keeps what the visitor typed and says so when sending fails', async () => {
    vi.stubEnv('VITE_WEB3FORMS_KEY', 'test-key')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }),
    )
    render(<Booking />)
    fillIn()
    fireEvent.submit(form())
    expect(await screen.findByRole('alert')).toHaveTextContent(/not sent/)
    expect(screen.getByLabelText('Your name')).toHaveValue('Maria Santos')
    expect(screen.getByRole('button', { name: 'Send inquiry' })).toBeEnabled()
  })

  it('tells the visitor honestly when the form is not connected yet (no access key)', async () => {
    vi.stubEnv('VITE_WEB3FORMS_KEY', '')
    render(<Booking />)
    fillIn()
    fireEvent.submit(form())
    expect(await screen.findByRole('status')).toHaveTextContent('Online booking opens soon')
  })

  it('quietly drops spam: a filled hidden field is never sent', async () => {
    vi.stubEnv('VITE_WEB3FORMS_KEY', 'test-key')
    const fetcher = replyWith({ success: true })
    vi.stubGlobal('fetch', fetcher)
    const { container } = render(<Booking />)
    fillIn()
    fireEvent.change(container.querySelector('input[name="company"]') as HTMLInputElement, { target: { value: 'spam.example' } })
    fireEvent.submit(form())
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/Thank you/))
    expect(fetcher).not.toHaveBeenCalled()
  })
})
