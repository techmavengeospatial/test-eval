import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import Page from './page'

describe('Page', () => {
  it('renders the Next.js logo', () => {
    render(<Page />)

    const logo = screen.getByAltText('Next.js logo');

    expect(logo).toBeInTheDocument();
  })
})
