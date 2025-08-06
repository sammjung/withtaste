import { describe, it, expect, jest, beforeEach } from '@jest/globals'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// Mock the server action
const mockCreateModel = jest.fn()
jest.mock('@/app/admin/actions', () => ({
  createModel: mockCreateModel
}))

// Mock router
const mockRefresh = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    refresh: mockRefresh
  })
}))

// Mock Supabase (needed because component imports actions which import Supabase)
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(),
}))

jest.mock('@supabase/ssr', () => ({}))

import { ModelCreationForm } from '@/components/admin/model-creation-form'

describe('ModelCreationForm', () => {
  const user = userEvent.setup()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders all form fields', () => {
    render(<ModelCreationForm />)

    expect(screen.getByLabelText(/model name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/display name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/organization/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/logo url/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/website url/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create model/i })).toBeInTheDocument()
  })

  it('validates required fields', async () => {
    render(<ModelCreationForm />)

    const submitButton = screen.getByRole('button', { name: /create model/i })
    await user.click(submitButton)

    // Should not call the action if required fields are empty
    expect(mockCreateModel).not.toHaveBeenCalled()
  })

  it('submits form with valid data', async () => {
    mockCreateModel.mockResolvedValue({ success: true, modelId: 'test-123' })
    
    render(<ModelCreationForm />)

    await user.type(screen.getByLabelText(/model name/i), 'gpt-4-turbo')
    await user.type(screen.getByLabelText(/display name/i), 'GPT-4 Turbo')
    await user.type(screen.getByLabelText(/organization/i), 'OpenAI')
    await user.type(screen.getByLabelText(/logo url/i), 'https://example.com/logo.png')
    await user.type(screen.getByLabelText(/description/i), 'Advanced language model')
    await user.type(screen.getByLabelText(/website url/i), 'https://openai.com')
    await user.selectOptions(screen.getByLabelText(/category/i), 'language-model')

    const submitButton = screen.getByRole('button', { name: /create model/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockCreateModel).toHaveBeenCalledWith({
        name: 'gpt-4-turbo',
        displayName: 'GPT-4 Turbo',
        organization: 'OpenAI',
        logoUrl: 'https://example.com/logo.png',
        description: 'Advanced language model',
        websiteUrl: 'https://openai.com',
        category: 'language-model'
      })
    })
  })

  it('shows loading state during form submission', async () => {
    // Mock a delayed response
    mockCreateModel.mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
    )
    
    render(<ModelCreationForm />)

    // Fill out required fields
    await user.type(screen.getByLabelText(/model name/i), 'test-model')
    await user.type(screen.getByLabelText(/display name/i), 'Test Model')
    await user.type(screen.getByLabelText(/organization/i), 'Test Org')

    const submitButton = screen.getByRole('button', { name: /create model/i })
    await user.click(submitButton)

    // Check loading state
    expect(screen.getByText(/creating model/i)).toBeInTheDocument()
    expect(submitButton).toBeDisabled()

    // Wait for completion
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /create model/i })).not.toBeDisabled()
    })
  })

  it('resets form after successful submission', async () => {
    mockCreateModel.mockResolvedValue({ success: true, modelId: 'test-123' })
    
    render(<ModelCreationForm />)

    const nameInput = screen.getByLabelText(/model name/i)
    const displayNameInput = screen.getByLabelText(/display name/i)

    await user.type(nameInput, 'test-model')
    await user.type(displayNameInput, 'Test Model')
    await user.type(screen.getByLabelText(/organization/i), 'Test Org')

    const submitButton = screen.getByRole('button', { name: /create model/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect((nameInput as HTMLInputElement).value).toBe('')
      expect((displayNameInput as HTMLInputElement).value).toBe('')
    })

    expect(mockRefresh).toHaveBeenCalled()
  })

  it('displays error message on failed submission', async () => {
    mockCreateModel.mockResolvedValue({ 
      success: false, 
      error: 'Model with this name already exists' 
    })
    
    render(<ModelCreationForm />)

    await user.type(screen.getByLabelText(/model name/i), 'existing-model')
    await user.type(screen.getByLabelText(/display name/i), 'Existing Model')
    await user.type(screen.getByLabelText(/organization/i), 'Test Org')

    const submitButton = screen.getByRole('button', { name: /create model/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/model with this name already exists/i)).toBeInTheDocument()
    })
  })

  it('validates URL fields format', async () => {
    render(<ModelCreationForm />)

    const logoUrlInput = screen.getByLabelText(/logo url/i)
    const websiteUrlInput = screen.getByLabelText(/website url/i)

    await user.type(logoUrlInput, 'invalid-url')
    await user.type(websiteUrlInput, 'also-invalid')

    // The HTML5 URL validation should prevent submission
    const submitButton = screen.getByRole('button', { name: /create model/i })
    await user.click(submitButton)

    expect(mockCreateModel).not.toHaveBeenCalled()
  })

  it('trims whitespace from text inputs', async () => {
    mockCreateModel.mockResolvedValue({ success: true, modelId: 'test-123' })
    
    render(<ModelCreationForm />)

    await user.type(screen.getByLabelText(/model name/i), '  test-model  ')
    await user.type(screen.getByLabelText(/display name/i), '  Test Model  ')
    await user.type(screen.getByLabelText(/organization/i), '  Test Org  ')

    const submitButton = screen.getByRole('button', { name: /create model/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(mockCreateModel).toHaveBeenCalledWith({
        name: 'test-model',
        displayName: 'Test Model',
        organization: 'Test Org',
        logoUrl: '',
        description: '',
        websiteUrl: '',
        category: 'general'
      })
    })
  })
})