describe('search - ui and navigation', () => {
  const STREAMS_URL = 'https://millions.co/streams'
  const SEARCH_MENU = '.css-sprkgv-menu'

  const openStreamsPage = () => {
    cy.visit(STREAMS_URL)
  }

  const openSearch = () => {
    cy.get('#homepageSearch').click()
    cy.get(SEARCH_MENU, { timeout: 15000 }).should('be.visible')
  }

  beforeEach(() => {
    cy.viewport(1280, 800)
    openStreamsPage()
  })

  it('search field shows UI and menu content on interaction', () => {
    cy.get('#homepageSearch', { timeout: 15000 }).should('be.visible')

    cy.contains('Search Athletes, Sports, Streams and more...', { timeout: 15000 })
      .should('be.visible')

    cy.get('button[aria-label="Search"]')
      .should('exist')
      .and('have.attr', 'aria-label', 'Search')

    cy.get('#homepageSearchInput')
      .scrollIntoView()
      .click({ force: true })

    cy.get(SEARCH_MENU).should('be.visible')

    const groups = [
      'Top Athletes',
      'Top Creators',
      'Latest Streams',
      'Media Posts',
      'Latest Drops'
    ]

    groups.forEach((group) => {
      cy.contains(group, { timeout: 15000 })
        .scrollIntoView()
        .should('be.visible')
    })
  })

  const navigationTests = [
    { group: 'Top Athletes', link: 'View All', path: '/athletes' },
    { group: 'Top Creators', link: 'View All', path: '/creators' },
    { group: 'Latest Drops', link: 'View Merch', path: '/merch' }
  ]

  navigationTests.forEach(({ group, link, path }) => {
    it(`${group} navigation`, () => {
      openSearch()

      cy.contains('.SearchGroupHeading_groupHeading__hHZjq', group)
        .scrollIntoView()
        .within(() => {
          cy.contains('a', link)
            .click({ force: true })
        })

      cy.location('pathname').should('eq', path)

      cy.go('back')
      cy.location('pathname').should('eq', '/streams')
    })
  })
})

describe('search - behavior', () => {
  const MENU = '.css-sprkgv-menu'
  const OPTION = '[id^="react-select-"][id*="-option-"]'

  const openSearch = () => {
    cy.visit('https://millions.co/streams')
    cy.get('#homepageSearch .css-139t2my-control').click()
    cy.get('#homepageSearchInput').should('be.focused')
    cy.get(MENU).should('be.visible')
  }

  const type = (text) => {
    cy.get('#homepageSearchInput').type(text, { force: true })
  }

  const clear = () => {
    cy.get('#homepageSearchInput').clear({ force: true })
  }

  beforeEach(() => {
    cy.viewport(1280, 800)
  })

  it('returns results for valid query', () => {
    openSearch()

    type('beckham')

    cy.get(OPTION, { timeout: 15000 })
      .should('have.length.greaterThan', 0)

    cy.contains(MENU, /beckham/i).should('exist')
  })

  it('shows empty state for invalid query', () => {
    openSearch()

    type('asdkjasdkj123')

    cy.get(MENU, { timeout: 15000 }).should('be.visible')

    cy.get(OPTION).should('have.length', 0)
  })

  it('clearing input resets menu state', () => {
    openSearch()

    type('messi')

    cy.get(OPTION).should('have.length.greaterThan', 0)

    clear()

    cy.contains(MENU, 'Top Athletes').should('exist')
  })
})

describe('streams filters - ui behavior', () => {
  const STREAM_TYPE = '[aria-label="Stream type"]'

  beforeEach(() => {
    cy.viewport(1280, 800)
    cy.visit('https://millions.co/streams')
  })

  it('updates stream type filter and restores default state on clear', () => {
    cy.contains(`${STREAM_TYPE} button`, /^All Streams$/i)
      .should('have.attr', 'aria-pressed', 'true')

    cy.contains(`${STREAM_TYPE} button`, /^PPV$/i)
      .click({ force: true })
      .should('have.attr', 'aria-pressed', 'true')

    cy.contains(`${STREAM_TYPE} button`, /^All Streams$/i)
      .should('have.attr', 'aria-pressed', 'false')

    cy.contains('button', /^Clear$/i)
      .click({ force: true })

    cy.contains(`${STREAM_TYPE} button`, /^All Streams$/i)
      .should('have.attr', 'aria-pressed', 'true')
  })
})

describe('streams filters - data behavior', () => {
  const STREAM_LIST = 'ul[class*="StreamsList_root"] > li'
  const STREAM_TYPE = '[aria-label="Stream type"]'

  beforeEach(() => {
    cy.viewport(1280, 800)
    cy.visit('https://millions.co/streams')
  })

  it('all streams can contain both free and paid streams', () => {
    cy.get(STREAM_LIST).should('have.length.greaterThan', 0)

    let hasFree = false
    let hasPaid = false

    cy.get(STREAM_LIST)
      .each(($card) => {
        cy.wrap($card).then(($el) => {
          const text = $el.text().toLowerCase()

          if (text.includes('free')) hasFree = true
          if (/\$\d+/.test(text)) hasPaid = true
        })
      })
      .then(() => {
        expect(hasFree || hasPaid).to.be.true
      })
  })

  it('ppv filter shows paid streams without free label', () => {
  const STREAM_TYPE = '[aria-label="Stream type"]'
  const STREAM_CARD = 'ul[class*="StreamsList_root"] > li'

  cy.visit('https://millions.co/streams')

  cy.contains(`${STREAM_TYPE} button`, /^PPV$/i)
    .click({ force: true })
    .should('have.attr', 'aria-pressed', 'true')

  cy.get(STREAM_CARD, { timeout: 15000 })
    .should(($cards) => {
      const hasFree = [...$cards].some(card =>
        card.innerText.toLowerCase().includes('free')
      )

      expect(hasFree).to.be.false
    })

  cy.get(STREAM_CARD).each(($card) => {
    cy.wrap($card).within(() => {
      cy.contains(/free/i).should('not.exist')

      cy.get('[class*="BaseCard_bottom"] p')
        .invoke('text')
        .then((text) => text.trim())
        .should('match', /\$\d+(\.\d+)?/)
    })
  })
})

  it('interviews shows streams with info and free label', () => {
    cy.contains(`${STREAM_TYPE} button`, /^Interviews$/i)
      .click({ force: true })
      .should('have.attr', 'aria-pressed', 'true')

    cy.get(STREAM_LIST).should('have.length.greaterThan', 0)

    cy.get(STREAM_LIST).each(($card) => {
      cy.wrap($card).within(() => {
        cy.get('[class*="BaseCard_labelWrapper"]').first().should('exist')
        cy.contains(/free/i).should('exist')
      })
    })
  })
})

describe('search & filter integration - behavior', () => {
  const PAGE_URL = 'https://millions.co/streams'
  const SEARCH_WRAPPER = '.SearchBar_searchBarWrapper__j3Zj1'
  const SEARCH_INPUT = '#storeNameAsyncSelectInput'
  const MENU = '.css-sprkgv-menu'
  const OPTION = '[id^="react-select-"][id*="-option-"]'

  const openPage = () => {
    cy.visit(PAGE_URL)
    cy.get(SEARCH_WRAPPER).should('exist')
  }

  const openSearch = () => {
    cy.get(SEARCH_INPUT).click({ force: true })
    cy.get(MENU, { timeout: 15000 }).should('be.visible')
  }

  const type = (text) => {
    cy.get(SEARCH_INPUT).type(text, { force: true })
  }

  const clear = () => {
    cy.get(SEARCH_INPUT).clear({ force: true })
  }

  beforeEach(() => {
    cy.viewport(1280, 800)
    openPage()
  })

  it('returns results for valid query with filters context', () => {
    openSearch()

    type('henry cejudo')

    cy.get(OPTION, { timeout: 15000 })
      .should('have.length.greaterThan', 0)
  })

  it('shows empty state for invalid query', () => {
    openSearch()

    type('asdkjasdkj123')

    cy.get(MENU, { timeout: 15000 }).should('be.visible')

    cy.get(OPTION, { timeout: 15000 })
      .should('have.length', 0)
  })

  it('clearing input resets filtered streams list', () => {
  openSearch()

  type('messi')

  cy.get('ul[class*="StreamsList"] > li', { timeout: 15000 })
    .should('have.length.greaterThan', 0)

  clear()

  cy.get('ul[class*="StreamsList"] > li', { timeout: 15000 })
    .should('have.length.greaterThan', 0)

  cy.contains('Athletes', { timeout: 15000 }).should('exist')
})
})