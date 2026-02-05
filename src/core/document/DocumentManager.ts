/**
 * Document Manager
 * 
 * Handles document CRUD operations, structure management,
 * and page manipulation. This is the core of the document model.
 */

import type {
  Document,
  Page,
  PageFormat,
  Paragraph,
  ContentBlock,
  MathFormula,
  Table
} from '@/types';

export class DocumentManager {
  private document: Document | null = null;
  private currentPageFormat: PageFormat;

  constructor() {
    // Default A4 at 96 DPI
    this.currentPageFormat = {
      width: 794,
      height: 1123,
      marginTop: 96,
      marginBottom: 96,
      marginLeft: 96,
      marginRight: 96,
    };
  }

  /**
   * Create a new document
   */
  createDocument(title: string = 'Untitled Document'): Document {
    const document: Document = {
      id: this.generateId(),
      title,
      pages: [this.createPage(1)],
      defaultPageFormat: { ...this.currentPageFormat },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.document = document;
    return document;
  }

  /**
   * Load an existing document
   */
  loadDocument(document: Document): void {
    this.document = { ...document };
    this.currentPageFormat = document.defaultPageFormat;
  }

  /**
   * Get the current document
   */
  getDocument(): Document | null {
    return this.document;
  }

  /**
   * Update document title
   */
  updateTitle(title: string): void {
    if (!this.document) throw new Error('No document loaded');
    this.document.title = title;
    this.document.updatedAt = new Date();
  }

  /**
   * Create a new page
   */
  createPage(pageNumber: number): Page {
    return {
      id: this.generateId(),
      pageNumber,
      content: [],
      format: { ...this.currentPageFormat },
    };
  }

  /**
   * Add a new page
   */
  addPage(afterPageId?: string): Page {
    if (!this.document) throw new Error('No document loaded');

    const newPageNumber = afterPageId
      ? this.document.pages.find(p => p.id === afterPageId)!.pageNumber + 1
      : this.document.pages.length + 1;

    const newPage = this.createPage(newPageNumber);

    if (afterPageId) {
      const index = this.document.pages.findIndex(p => p.id === afterPageId);
      this.document.pages.splice(index + 1, 0, newPage);
    } else {
      this.document.pages.push(newPage);
    }

    this.updatePageNumbers();
    this.document.updatedAt = new Date();

    return newPage;
  }

  /**
   * Delete a page
   */
  deletePage(pageId: string): void {
    if (!this.document) throw new Error('No document loaded');

    if (this.document.pages.length <= 1) {
      throw new Error('Cannot delete the last page');
    }

    const index = this.document.pages.findIndex(p => p.id === pageId);
    this.document.pages.splice(index, 1);
    this.updatePageNumbers();
    this.document.updatedAt = new Date();
  }

  /**
   * Get a page by ID
   */
  getPage(pageId: string): Page | undefined {
    return this.document?.pages.find(p => p.id === pageId);
  }

  /**
   * Get a page by page number
   */
  getPageByNumber(pageNumber: number): Page | undefined {
    return this.document?.pages.find(p => p.pageNumber === pageNumber);
  }

  /**
   * Add content block to a page
   */
  addContentBlock(pageId: string, block: ContentBlock, atIndex?: number): void {
    const page = this.getPage(pageId);
    if (!page) throw new Error('Page not found');

    if (atIndex !== undefined) {
      page.content.splice(atIndex, 0, block);
    } else {
      page.content.push(block);
    }

    this.document!.updatedAt = new Date();
  }

  /**
   * Update a content block
   */
  updateContentBlock(pageId: string, blockId: string, updates: Partial<ContentBlock>): void {
    const page = this.getPage(pageId);
    if (!page) throw new Error('Page not found');

    const blockIndex = page.content.findIndex(b => b.id === blockId);
    if (blockIndex === -1) throw new Error('Block not found');

    page.content[blockIndex] = { ...page.content[blockIndex], ...updates };
    this.document!.updatedAt = new Date();
  }

  /**
   * Delete a content block
   */
  deleteContentBlock(pageId: string, blockId: string): void {
    const page = this.getPage(pageId);
    if (!page) throw new Error('Page not found');

    const index = page.content.findIndex(b => b.id === blockId);
    if (index === -1) throw new Error('Block not found');

    page.content.splice(index, 1);
    this.document!.updatedAt = new Date();
  }

  /**
   * Add a paragraph to a page
   */
  addParagraph(
    pageId: string,
    text: string = '',
    alignment: Paragraph['alignment'] = 'left',
    indent: number = 0
  ): Paragraph {
    const paragraph: Paragraph = {
      id: this.generateId(),
      text,
      alignment,
      indent,
      lineHeight: 1.5,
      spacing: 0,
    };

    this.addContentBlock(pageId, paragraph);
    return paragraph;
  }

  /**
   * Add a math formula to a page
   */
  addMathFormula(
    pageId: string,
    latex: string,
    displayMode: boolean = false
  ): MathFormula {
    const formula: MathFormula = {
      id: this.generateId(),
      latex,
      displayMode,
    };

    this.addContentBlock(pageId, formula);
    return formula;
  }

  /**
   * Add a table to a page
   */
  addTable(
    pageId: string,
    rows: number,
    cols: number,
    showBorders: boolean = true
  ): Table {
    const cells: Table['cells'] = [];
    for (let i = 0; i < rows; i++) {
      const row: Table['cells'][0] = [];
      for (let j = 0; j < cols; j++) {
        row.push({
          content: '',
          colSpan: 1,
          rowSpan: 1,
        });
      }
      cells.push(row);
    }

    const table: Table = {
      id: this.generateId(),
      rows,
      cols,
      cells,
      showBorders,
      borderStyle: 'solid',
    };

    this.addContentBlock(pageId, table);
    return table;
  }

  /**
   * Update page format
   */
  updatePageFormat(pageId: string, format: Partial<PageFormat>): void {
    const page = this.getPage(pageId);
    if (!page) throw new Error('Page not found');

    page.format = { ...page.format, ...format };
    this.document!.updatedAt = new Date();
  }

  /**
   * Move a content block to another page
   */
  moveContentBlock(
    sourcePageId: string,
    blockId: string,
    targetPageId: string,
    targetIndex?: number
  ): void {
    const sourcePage = this.getPage(sourcePageId);
    const targetPage = this.getPage(targetPageId);
    if (!sourcePage || !targetPage) throw new Error('Page not found');

    const blockIndex = sourcePage.content.findIndex(b => b.id === blockId);
    if (blockIndex === -1) throw new Error('Block not found');

    const [block] = sourcePage.content.splice(blockIndex, 1);

    if (targetIndex !== undefined) {
      targetPage.content.splice(targetIndex, 0, block);
    } else {
      targetPage.content.push(block);
    }

    this.document!.updatedAt = new Date();
  }

  /**
   * Get document statistics
   */
  getDocumentStats() {
    if (!this.document) return null;

    let totalParagraphs = 0;
    let totalWords = 0;
    let totalCharacters = 0;
    let totalFormulas = 0;
    let totalTables = 0;

    for (const page of this.document.pages) {
      for (const block of page.content) {
        if (block.id.startsWith('para')) {
          totalParagraphs++;
          totalWords += block.text.split(/\s+/).filter(w => w).length;
          totalCharacters += block.text.length;
        } else if (block.id.startsWith('formula')) {
          totalFormulas++;
        } else if (block.id.startsWith('table')) {
          totalTables++;
        }
      }
    }

    return {
      pages: this.document.pages.length,
      paragraphs: totalParagraphs,
      words: totalWords,
      characters: totalCharacters,
      formulas: totalFormulas,
      tables: totalTables,
    };
  }

  /**
   * Export document as JSON
   */
  exportJSON(): string {
    if (!this.document) throw new Error('No document loaded');
    return JSON.stringify(this.document, null, 2);
  }

  /**
   * Import document from JSON
   */
  importJSON(json: string): Document {
    const document = JSON.parse(json);
    document.createdAt = new Date(document.createdAt);
    document.updatedAt = new Date(document.updatedAt);
    this.loadDocument(document);
    return document;
  }

  /**
   * Update all page numbers after insertion/deletion
   */
  private updatePageNumbers(): void {
    if (!this.document) return;
    this.document.pages.forEach((page, index) => {
      page.pageNumber = index + 1;
    });
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
