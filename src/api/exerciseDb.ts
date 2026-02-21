const BASE_URL = 'https://exercisedb.dev/api/v1';

// ==================== TYPES ====================
export interface ExerciseDbExercise {
  exerciseId: string;
  name: string;
  gifUrl: string;
  targetMuscles: string[];
  bodyParts: string[];
  equipments: string[];
}

export interface ExerciseDbResponse {
  success: boolean;
  data: ExerciseDbExercise[];
  metadata?: {
    totalExercises: number;
    totalPages: number;
    currentPage: number;
    previousPage: string | null;
    nextPage: string | null;
  };
}

export interface ExerciseDbSingleResponse {
  success: boolean;
  data: ExerciseDbExercise;
}

// ==================== API FUNCTIONS ====================

/**
 * Get all exercises with optional search and pagination
 */
export async function getAllExercises(params?: {
  offset?: number;
  limit?: number;
  search?: string;
  sortBy?: 'name' | 'exerciseId' | 'targetMuscles' | 'bodyParts' | 'equipments';
  sortOrder?: 'asc' | 'desc';
}): Promise<ExerciseDbResponse> {
  try {
    const queryParams = new URLSearchParams();
    if (params?.offset) queryParams.append('offset', params.offset.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const url = `${BASE_URL}/exercises${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`ExerciseDB API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching exercises:', error);
    throw error;
  }
}

/**
 * Search exercises with fuzzy matching
 */
export async function searchExercises(params: {
  search: string;
  offset?: number;
  limit?: number;
}): Promise<ExerciseDbResponse> {
  try {
    const queryParams = new URLSearchParams();
    queryParams.append('search', params.search);
    if (params.offset) queryParams.append('offset', params.offset.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());

    const url = `${BASE_URL}/exercises/search?${queryParams.toString()}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`ExerciseDB API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error searching exercises:', error);
    throw error;
  }
}

/**
 * Advanced exercise filtering with multiple criteria
 */
export async function filterExercises(params: {
  search?: string;
  muscles?: string;
  bodyParts?: string;
  equipments?: string;
  offset?: number;
  limit?: number;
}): Promise<ExerciseDbResponse> {
  try {
    const queryParams = new URLSearchParams();
    if (params.search) queryParams.append('search', params.search);
    if (params.muscles) queryParams.append('muscles', params.muscles);
    if (params.bodyParts) queryParams.append('bodyParts', params.bodyParts);
    if (params.equipments) queryParams.append('equipments', params.equipments);
    if (params.offset) queryParams.append('offset', params.offset.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());

    const url = `${BASE_URL}/exercises/filter?${queryParams.toString()}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`ExerciseDB API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error filtering exercises:', error);
    throw error;
  }
}

/**
 * Get exercise by ID
 */
export async function getExerciseById(exerciseId: string): Promise<ExerciseDbSingleResponse> {
  try {
    const response = await fetch(`${BASE_URL}/exercises/${exerciseId}`);
    
    if (!response.ok) {
      throw new Error(`ExerciseDB API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching exercise:', error);
    throw error;
  }
}

/**
 * Get exercises by body part
 */
export async function getExercisesByBodyPart(
  bodyPartName: string,
  params?: { offset?: number; limit?: number }
): Promise<ExerciseDbResponse> {
  try {
    const queryParams = new URLSearchParams();
    if (params?.offset) queryParams.append('offset', params.offset.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const url = `${BASE_URL}/exercises/bodyParts/${encodeURIComponent(bodyPartName)}${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`ExerciseDB API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching exercises by body part:', error);
    throw error;
  }
}

/**
 * Get exercises by equipment
 */
export async function getExercisesByEquipment(
  equipmentName: string,
  params?: { offset?: number; limit?: number }
): Promise<ExerciseDbResponse> {
  try {
    const queryParams = new URLSearchParams();
    if (params?.offset) queryParams.append('offset', params.offset.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const url = `${BASE_URL}/exercises/equipments/${encodeURIComponent(equipmentName)}${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`ExerciseDB API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching exercises by equipment:', error);
    throw error;
  }
}

/**
 * Get exercises by target muscle
 */
export async function getExercisesByMuscle(
  muscleName: string,
  params?: { offset?: number; limit?: number }
): Promise<ExerciseDbResponse> {
  try {
    const queryParams = new URLSearchParams();
    if (params?.offset) queryParams.append('offset', params.offset.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const url = `${BASE_URL}/exercises/muscles/${encodeURIComponent(muscleName)}${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`ExerciseDB API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching exercises by muscle:', error);
    throw error;
  }
}

/**
 * Get all available muscles
 */
export async function getAllMuscles(): Promise<{ success: boolean; data: string[] }> {
  try {
    const response = await fetch(`${BASE_URL}/muscles`);
    
    if (!response.ok) {
      throw new Error(`ExerciseDB API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching muscles:', error);
    throw error;
  }
}

/**
 * Get all available equipment types
 */
export async function getAllEquipments(): Promise<{ success: boolean; data: string[] }> {
  try {
    const response = await fetch(`${BASE_URL}/equipments`);
    
    if (!response.ok) {
      throw new Error(`ExerciseDB API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching equipments:', error);
    throw error;
  }
}

/**
 * Get all available body parts
 */
export async function getAllBodyParts(): Promise<{ success: boolean; data: string[] }> {
  try {
    const response = await fetch(`${BASE_URL}/bodyparts`);
    
    if (!response.ok) {
      throw new Error(`ExerciseDB API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching body parts:', error);
    throw error;
  }
}
