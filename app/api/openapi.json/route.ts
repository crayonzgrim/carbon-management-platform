import { NextResponse } from 'next/server';

const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Carbon Management Platform API',
    version: '1.0.0',
    description:
      'Next.js Route Handler 기반 fake backend API입니다. 지연 시간과 write 실패율은 실제 서버 통신 시나리오를 검증하기 위해 서버 라우트 뒤에서 처리됩니다.'
  },
  servers: [{ url: '/', description: 'Local Next.js server' }],
  tags: [
    { name: 'Activities', description: 'PCF 활동 데이터 API' },
    { name: 'Emission Factors', description: '배출계수 조회 API' },
    { name: 'Reports', description: '보고서 API' }
  ],
  paths: {
    '/api/activities': {
      get: {
        tags: ['Activities'],
        summary: '활동 데이터 목록 조회',
        parameters: [
          {
            name: 'companyId',
            in: 'query',
            required: false,
            schema: { type: 'string', example: 'c1' }
          }
        ],
        responses: {
          '200': {
            description: '활동 데이터 목록',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    activities: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Activity' }
                    }
                  },
                  required: ['activities']
                }
              }
            }
          }
        }
      },
      post: {
        tags: ['Activities'],
        summary: '활동 데이터 생성 또는 일괄 생성',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                oneOf: [
                  { $ref: '#/components/schemas/ActivityInput' },
                  { $ref: '#/components/schemas/BulkActivityInput' }
                ]
              }
            }
          }
        },
        responses: {
          '201': {
            description: '생성 완료',
            content: {
              'application/json': {
                schema: {
                  oneOf: [
                    {
                      type: 'object',
                      properties: {
                        activity: { $ref: '#/components/schemas/Activity' }
                      },
                      required: ['activity']
                    },
                    {
                      type: 'object',
                      properties: {
                        activities: {
                          type: 'array',
                          items: { $ref: '#/components/schemas/Activity' }
                        }
                      },
                      required: ['activities']
                    }
                  ]
                }
              }
            }
          },
          '400': { $ref: '#/components/responses/BadRequest' },
          '500': { $ref: '#/components/responses/ServerError' }
        }
      },
      delete: {
        tags: ['Activities'],
        summary: '활동 데이터 삭제',
        parameters: [
          {
            name: 'id',
            in: 'query',
            required: true,
            schema: { type: 'string', example: 'a1' }
          }
        ],
        responses: {
          '204': { description: '삭제 완료' },
          '400': { $ref: '#/components/responses/BadRequest' },
          '500': { $ref: '#/components/responses/ServerError' }
        }
      }
    },
    '/api/emission-factors': {
      get: {
        tags: ['Emission Factors'],
        summary: '배출계수 목록 조회',
        responses: {
          '200': {
            description: '배출계수 목록',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    emissionFactors: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/EmissionFactor' }
                    }
                  },
                  required: ['emissionFactors']
                }
              }
            }
          }
        }
      }
    },
    '/api/reports': {
      get: {
        tags: ['Reports'],
        summary: '보고서 목록 조회',
        parameters: [
          {
            name: 'companyId',
            in: 'query',
            required: false,
            schema: { type: 'string', example: 'c1' }
          }
        ],
        responses: {
          '200': {
            description: '보고서 목록',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    posts: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Post' }
                    }
                  },
                  required: ['posts']
                }
              }
            }
          }
        }
      },
      post: {
        tags: ['Reports'],
        summary: '보고서 생성',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PostInput' }
            }
          }
        },
        responses: {
          '201': {
            description: '생성 완료',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    post: { $ref: '#/components/schemas/Post' }
                  },
                  required: ['post']
                }
              }
            }
          },
          '400': { $ref: '#/components/responses/BadRequest' },
          '500': { $ref: '#/components/responses/ServerError' }
        }
      },
      patch: {
        tags: ['Reports'],
        summary: '보고서 수정',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PostUpdateInput' }
            }
          }
        },
        responses: {
          '200': {
            description: '수정 완료',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    post: { $ref: '#/components/schemas/Post' }
                  },
                  required: ['post']
                }
              }
            }
          },
          '400': { $ref: '#/components/responses/BadRequest' },
          '500': { $ref: '#/components/responses/ServerError' }
        }
      },
      delete: {
        tags: ['Reports'],
        summary: '보고서 삭제',
        parameters: [
          {
            name: 'id',
            in: 'query',
            required: true,
            schema: { type: 'string', example: 'p1' }
          }
        ],
        responses: {
          '204': { description: '삭제 완료' },
          '400': { $ref: '#/components/responses/BadRequest' },
          '500': { $ref: '#/components/responses/ServerError' }
        }
      }
    }
  },
  components: {
    responses: {
      BadRequest: {
        description: '잘못된 요청',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' }
          }
        }
      },
      ServerError: {
        description: '서버 오류 또는 fake backend write 실패',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' }
          }
        }
      }
    },
    schemas: {
      ActivityType: {
        type: 'string',
        enum: ['electricity', 'raw_material', 'transport']
      },
      ActivityUnit: {
        type: 'string',
        enum: ['kWh', 'kg', 'ton-km']
      },
      EmissionFactorUnit: {
        type: 'string',
        enum: ['kgCO2e/kWh', 'kgCO2e/kg', 'kgCO2e/ton-km']
      },
      Activity: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'a1' },
          companyId: { type: 'string', example: 'c1' },
          activityDate: {
            type: 'string',
            format: 'date',
            example: '2025-01-01'
          },
          yearMonth: { type: 'string', example: '2025-01' },
          type: { $ref: '#/components/schemas/ActivityType' },
          description: { type: 'string', example: '한국전력' },
          quantity: { type: 'number', example: 110 },
          unit: { $ref: '#/components/schemas/ActivityUnit' }
        },
        required: [
          'id',
          'companyId',
          'activityDate',
          'yearMonth',
          'type',
          'description',
          'quantity',
          'unit'
        ]
      },
      ActivityInput: {
        type: 'object',
        properties: {
          companyId: { type: 'string', example: 'c1' },
          activityDate: {
            type: 'string',
            format: 'date',
            example: '2025-01-01'
          },
          type: { $ref: '#/components/schemas/ActivityType' },
          description: { type: 'string', example: '한국전력' },
          quantity: { type: 'number', example: 110 },
          unit: { $ref: '#/components/schemas/ActivityUnit' }
        },
        required: [
          'companyId',
          'activityDate',
          'type',
          'description',
          'quantity',
          'unit'
        ]
      },
      BulkActivityInput: {
        type: 'object',
        properties: {
          activities: {
            type: 'array',
            items: { $ref: '#/components/schemas/ActivityInput' }
          }
        },
        required: ['activities']
      },
      EmissionFactor: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'ef1' },
          type: { $ref: '#/components/schemas/ActivityType' },
          description: { type: 'string', example: '한국전력' },
          factor: { type: 'number', example: 0.456 },
          unit: { $ref: '#/components/schemas/EmissionFactorUnit' },
          version: { type: 'string', example: '2025.1' },
          validFrom: { type: 'string', example: '2025-01' }
        },
        required: [
          'id',
          'type',
          'description',
          'factor',
          'unit',
          'version',
          'validFrom'
        ]
      },
      Post: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'p1' },
          title: { type: 'string', example: 'Sustainability Report Q1' },
          resourceUid: { type: 'string', example: 'c1' },
          dateTime: { type: 'string', example: '2025-01' },
          content: { type: 'string', example: 'Quarterly CO2 update' }
        },
        required: ['id', 'title', 'resourceUid', 'dateTime', 'content']
      },
      PostInput: {
        type: 'object',
        properties: {
          title: { type: 'string', example: 'Sustainability Report Q1' },
          resourceUid: { type: 'string', example: 'c1' },
          dateTime: { type: 'string', example: '2025-01' },
          content: { type: 'string', example: 'Quarterly CO2 update' }
        },
        required: ['title', 'resourceUid', 'dateTime', 'content']
      },
      PostUpdateInput: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'p1' },
          title: { type: 'string', example: 'Updated sustainability report' },
          resourceUid: { type: 'string', example: 'c1' },
          dateTime: { type: 'string', example: '2025-02' },
          content: { type: 'string', example: 'Updated report content' }
        },
        required: ['id']
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          message: { type: 'string', example: '서버 오류' }
        },
        required: ['message']
      }
    }
  }
} as const;

export async function GET() {
  return NextResponse.json(openApiDocument);
}
