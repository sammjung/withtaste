import { describe, it, expect, jest, beforeEach } from '@jest/globals'

// Mock Supabase modules before importing anything else
jest.mock('@/lib/supabase/admin', () => ({
  createAdminClient: jest.fn()
}))

// Mock revalidatePath
jest.mock('next/cache', () => ({
  revalidatePath: jest.fn()
}))

// Mock all Supabase dependencies
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(),
}))

jest.mock('@supabase/ssr', () => ({}))

import { createModel } from '@/app/admin/actions'
import { createAdminClient } from '@/lib/supabase/admin'

const mockSupabase = {
  from: jest.fn().mockReturnThis(),
  insert: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  single: jest.fn().mockReturnThis(),
  eq: jest.fn().mockReturnThis(),
  delete: jest.fn().mockReturnThis(),
}

describe('Model Creation Actions', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(createAdminClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  describe('createModel', () => {
    const validModelInput = {
      name: 'gpt-4',
      displayName: 'GPT-4',
      organization: 'OpenAI',
      logoUrl: 'https://example.com/logo.png',
      description: 'Advanced language model',
      websiteUrl: 'https://openai.com',
      category: 'language-model'
    }

    it('successfully creates a model and initializes ELO rating', async () => {
      const mockModel = { id: 'model-123', ...validModelInput }
      
      // Mock successful model creation
      mockSupabase.insert.mockResolvedValueOnce({ data: mockModel, error: null })
      mockSupabase.single.mockResolvedValueOnce({ data: mockModel, error: null })
      
      // Mock successful ELO rating initialization
      mockSupabase.insert.mockResolvedValueOnce({ data: { id: 'elo-123' }, error: null })

      const result = await createModel(validModelInput)

      expect(result.success).toBe(true)
      expect(result.modelId).toBe('model-123')

      // Verify model creation call
      expect(mockSupabase.from).toHaveBeenCalledWith('models')
      expect(mockSupabase.insert).toHaveBeenCalledWith({
        name: validModelInput.name,
        display_name: validModelInput.displayName,
        organization: validModelInput.organization,
        logo_url: validModelInput.logoUrl,
        description: validModelInput.description,
        website_url: validModelInput.websiteUrl,
        category: validModelInput.category,
      })

      // Verify ELO rating initialization call
      expect(mockSupabase.from).toHaveBeenCalledWith('elo_ratings')
      expect(mockSupabase.insert).toHaveBeenCalledWith({
        model_id: 'model-123',
        rating: 1200,
        games_played: 0,
        wins: 0,
        losses: 0,
        win_rate: 0,
        uncertainty: 350
      })
    })

    it('fails when model creation fails', async () => {
      // Mock failed model creation
      mockSupabase.insert.mockResolvedValueOnce({ 
        data: null, 
        error: { message: 'Model with this name already exists' } 
      })
      mockSupabase.single.mockResolvedValueOnce({ 
        data: null, 
        error: { message: 'Model with this name already exists' } 
      })

      const result = await createModel(validModelInput)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to create model')
    })

    it('fails when ELO rating creation fails', async () => {
      const mockModel = { id: 'model-123', ...validModelInput }
      
      // Mock successful model creation
      mockSupabase.insert.mockResolvedValueOnce({ data: mockModel, error: null })
      mockSupabase.single.mockResolvedValueOnce({ data: mockModel, error: null })
      
      // Mock failed ELO rating creation
      mockSupabase.insert.mockResolvedValueOnce({ 
        data: null, 
        error: { message: 'Failed to create ELO rating' } 
      })

      const result = await createModel(validModelInput)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to create model')
    })

    it('handles missing required fields', async () => {
      const invalidInput = {
        name: '',
        displayName: 'Test Model',
        organization: '',
        logoUrl: '',
        description: '',
        websiteUrl: '',
        category: 'general'
      }

      // Mock validation error
      mockSupabase.insert.mockResolvedValueOnce({ 
        data: null, 
        error: { message: 'Name cannot be empty' } 
      })
      mockSupabase.single.mockResolvedValueOnce({ 
        data: null, 
        error: { message: 'Name cannot be empty' } 
      })

      const result = await createModel(invalidInput)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Failed to create model')
    })

    it('sanitizes and validates input data', async () => {
      const inputWithSpaces = {
        ...validModelInput,
        name: '  gpt-4-turbo  ',
        displayName: '  GPT-4 Turbo  ',
        organization: '  OpenAI  '
      }

      const mockModel = { id: 'model-123', ...inputWithSpaces }
      
      mockSupabase.insert.mockResolvedValueOnce({ data: mockModel, error: null })
      mockSupabase.single.mockResolvedValueOnce({ data: mockModel, error: null })
      mockSupabase.insert.mockResolvedValueOnce({ data: { id: 'elo-123' }, error: null })

      await createModel(inputWithSpaces)

      // Verify trimmed values are passed to database
      expect(mockSupabase.insert).toHaveBeenCalledWith({
        name: 'gpt-4-turbo',
        display_name: 'GPT-4 Turbo',
        organization: 'OpenAI',
        logo_url: inputWithSpaces.logoUrl,
        description: inputWithSpaces.description,
        website_url: inputWithSpaces.websiteUrl,
        category: inputWithSpaces.category,
      })
    })
  })
})