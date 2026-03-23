from fastapi import APIRouter, Depends
from app.models.user import User
from app.utils.jwt import get_current_user
import datetime

router = APIRouter(prefix="/api/trade-data", tags=["Trade Data"])

# Mock external trade data representing UNCTAD, WTO, and BIS data sources.
# In production, these would be real HTTP calls to external APIs.

def _current_year():
    return datetime.datetime.now().year

@router.get("/unctad")
async def get_unctad_data(current_user: User = Depends(get_current_user)):
    """
    Simulates UNCTAD (UN Conference on Trade and Development) trade data.
    Mirrors the real UNCTAD API structure for global merchandise trade statistics.
    """
    year = _current_year()
    return {
        "source": "UNCTAD",
        "description": "UN Conference on Trade and Development – Global Trade Statistics",
        "last_updated": f"{year}-01-01",
        "data": {
            "global_merchandise_trade": [
                {"year": year - 4, "exports_usd_bn": 19_483, "imports_usd_bn": 19_801},
                {"year": year - 3, "exports_usd_bn": 17_743, "imports_usd_bn": 17_561},
                {"year": year - 2, "exports_usd_bn": 22_001, "imports_usd_bn": 22_418},
                {"year": year - 1, "exports_usd_bn": 23_845, "imports_usd_bn": 24_010},
                {"year": year,     "exports_usd_bn": 24_912, "imports_usd_bn": 25_200},
            ],
            "top_trading_nations": [
                {"rank": 1, "country": "China",         "exports_usd_bn": 3_590, "share_pct": 14.4},
                {"rank": 2, "country": "United States", "exports_usd_bn": 2_065, "share_pct": 8.3},
                {"rank": 3, "country": "Germany",       "exports_usd_bn": 1_660, "share_pct": 6.7},
                {"rank": 4, "country": "Netherlands",   "exports_usd_bn": 1_020, "share_pct": 4.1},
                {"rank": 5, "country": "Japan",         "exports_usd_bn": 921,   "share_pct": 3.7},
                {"rank": 6, "country": "South Korea",   "exports_usd_bn": 869,   "share_pct": 3.5},
                {"rank": 7, "country": "Italy",         "exports_usd_bn": 756,   "share_pct": 3.1},
                {"rank": 8, "country": "France",        "exports_usd_bn": 720,   "share_pct": 2.9},
                {"rank": 9, "country": "India",         "exports_usd_bn": 665,   "share_pct": 2.7},
                {"rank": 10,"country": "United Kingdom","exports_usd_bn": 580,   "share_pct": 2.3},
            ],
            "trade_by_sector": [
                {"sector": "Manufactured Goods",       "share_pct": 64.2},
                {"sector": "Fuels & Mining Products",  "share_pct": 18.1},
                {"sector": "Agricultural Products",    "share_pct": 10.4},
                {"sector": "Other",                    "share_pct": 7.3},
            ]
        }
    }


@router.get("/wto")
async def get_wto_data(current_user: User = Depends(get_current_user)):
    """
    Simulates WTO (World Trade Organization) trade stats data.
    Mirrors the WTO Stats Portal structure.
    """
    year = _current_year()
    return {
        "source": "WTO Trade Stats",
        "description": "World Trade Organization – Trade Policy and Statistics",
        "last_updated": f"{year}-01-01",
        "data": {
            "world_trade_growth": [
                {"year": year - 4, "merchandise_volume_growth_pct":  2.7, "services_growth_pct": 3.5},
                {"year": year - 3, "merchandise_volume_growth_pct": -5.3, "services_growth_pct":-7.9},
                {"year": year - 2, "merchandise_volume_growth_pct":  9.8, "services_growth_pct": 14.2},
                {"year": year - 1, "merchandise_volume_growth_pct":  3.1, "services_growth_pct": 9.7},
                {"year": year,     "merchandise_volume_growth_pct":  2.6, "services_growth_pct": 5.2},
            ],
            "trade_finance_alerts": [
                {
                    "id": "WTO-2026-001",
                    "type": "Tariff Update",
                    "description": "EU imposes new import duties on steel and aluminium products from select nations.",
                    "affected_sectors": ["Steel", "Aluminium"],
                    "issued": f"{year}-01-15"
                },
                {
                    "id": "WTO-2026-002",
                    "type": "Trade Dispute",
                    "description": "US-China trade dispute resolution: phased tariff reductions agreed Q1.",
                    "affected_sectors": ["Technology", "Consumer Goods"],
                    "issued": f"{year}-02-03"
                },
                {
                    "id": "WTO-2025-045",
                    "type": "Trade Facilitation",
                    "description": "New WTO agreement on e-commerce reduces customs barriers for digital goods.",
                    "affected_sectors": ["Digital Services", "Software"],
                    "issued": f"{year - 1}-11-20"
                }
            ],
            "regional_trade_flows": [
                {"region": "Asia-Pacific",          "exports_usd_bn": 7_890, "imports_usd_bn": 7_420},
                {"region": "Europe",                "exports_usd_bn": 7_350, "imports_usd_bn": 7_100},
                {"region": "North America",         "exports_usd_bn": 3_980, "imports_usd_bn": 4_250},
                {"region": "Middle East",           "exports_usd_bn": 1_240, "imports_usd_bn": 1_100},
                {"region": "Africa",                "exports_usd_bn": 560,   "imports_usd_bn": 680},
                {"region": "Latin America",         "exports_usd_bn": 780,   "imports_usd_bn": 820},
            ]
        }
    }


@router.get("/bis")
async def get_bis_data(current_user: User = Depends(get_current_user)):
    """
    Simulates BIS (Bank for International Settlements) trade finance data.
    Mirrors the BIS statistics structure for trade finance market data.
    """
    year = _current_year()
    return {
        "source": "BIS Data",
        "description": "Bank for International Settlements – Trade Finance and Payment Statistics",
        "last_updated": f"{year}-01-01",
        "data": {
            "trade_finance_market": [
                {"year": year - 4, "outstanding_credit_usd_bn": 3_200, "letter_of_credit_usd_bn": 1_940, "documentary_collection_usd_bn": 530},
                {"year": year - 3, "outstanding_credit_usd_bn": 2_880, "letter_of_credit_usd_bn": 1_720, "documentary_collection_usd_bn": 490},
                {"year": year - 2, "outstanding_credit_usd_bn": 3_450, "letter_of_credit_usd_bn": 2_080, "documentary_collection_usd_bn": 580},
                {"year": year - 1, "outstanding_credit_usd_bn": 3_780, "letter_of_credit_usd_bn": 2_300, "documentary_collection_usd_bn": 620},
                {"year": year,     "outstanding_credit_usd_bn": 4_020, "letter_of_credit_usd_bn": 2_450, "documentary_collection_usd_bn": 650},
            ],
            "financing_gap": {
                "global_gap_usd_bn": 1_700,
                "developing_countries_share_pct": 74,
                "sme_rejection_rate_pct": 45,
                "description": "Global trade finance gap: the difference between demand for and supply of trade finance."
            },
            "key_risk_indicators": [
                {"indicator": "Global Documentary Credit Default Rate",    "value": "0.12%", "trend": "stable"},
                {"indicator": "Average LoC Processing Time (days)",        "value": "5.2",   "trend": "improving"},
                {"indicator": "Correspondent Banking Relationships (active)","value": "180,421","trend": "declining"},
                {"indicator": "Trade Finance Digitization Adoption",       "value": "34%",   "trend": "increasing"},
            ],
            "currency_composition": [
                {"currency": "USD", "share_pct": 47.2},
                {"currency": "EUR", "share_pct": 22.8},
                {"currency": "GBP", "share_pct": 7.4},
                {"currency": "CNY", "share_pct": 7.0},
                {"currency": "JPY", "share_pct": 4.1},
                {"currency": "Other","share_pct": 11.5},
            ]
        }
    }


@router.get("/summary")
async def get_trade_data_summary(current_user: User = Depends(get_current_user)):
    """Returns a combined summary from all three external data sources."""
    year = _current_year()
    unctad = await get_unctad_data(current_user)
    wto    = await get_wto_data(current_user)
    bis    = await get_bis_data(current_user)

    return {
        "year": year,
        "sources": ["UNCTAD", "WTO Trade Stats", "BIS Data"],
        "global_exports_usd_bn":   unctad["data"]["global_merchandise_trade"][-1]["exports_usd_bn"],
        "trade_growth_pct":        wto["data"]["world_trade_growth"][-1]["merchandise_volume_growth_pct"],
        "trade_finance_outstanding_usd_bn": bis["data"]["trade_finance_market"][-1]["outstanding_credit_usd_bn"],
        "trade_finance_gap_usd_bn": bis["data"]["financing_gap"]["global_gap_usd_bn"],
        "active_alerts": len(wto["data"]["trade_finance_alerts"]),
    }
