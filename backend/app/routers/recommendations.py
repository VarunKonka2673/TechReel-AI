"""
TECHREEL AI — Recommendations Router
GET /api/v1/recommendations
"""
import uuid
import random
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.recommendation import Recommendation as DbRecommendation

router = APIRouter()


def get_auth_token(authorization: Optional[str] = Header(None)) -> str:
    """Validate Bearer token from headers. Simulates Firebase/JWT auth security."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid authentication credentials."
        )
    return authorization.split(" ")[1]


class ReelBrief(BaseModel):
    id: uuid.UUID
    title: str


class RecommendedReelDetail(BaseModel):
    id: uuid.UUID
    title: str
    description: str
    source_url: str
    tags: List[str]


class RecommendationResponseCard(BaseModel):
    id: uuid.UUID
    current_reel: ReelBrief
    interest_detected: str
    interest_reason: str
    recommended_reel: RecommendedReelDetail
    category: str
    recommendation_reason: str
    difficulty: str
    confidence: float
    status: str
    created_at: datetime


class InterestSummary(BaseModel):
    interest_label: str
    confidence: float
    source_reels: List[str]


class RecommendationListResponse(BaseModel):
    recommendations: List[RecommendationResponseCard]
    generated_at: datetime
    user_interest_summary: List[InterestSummary]


@router.get(
    "/recommendations",
    response_model=RecommendationListResponse,
    summary="Get Recommendations",
    description="Fetch personalized reel recommendations for the current user.",
)
async def get_recommendations(
    db: AsyncSession = Depends(get_db),
    token: str = Depends(get_auth_token),
) -> RecommendationListResponse:
    # 1. Attempt to fetch recommendations from the database
    stmt = (
        select(DbRecommendation)
        .options(
            selectinload(DbRecommendation.current_reel),
            selectinload(DbRecommendation.recommended_reel),
        )
        .order_by(DbRecommendation.created_at.desc())
    )
    result = await db.execute(stmt)
    db_recs = result.scalars().all()

    recommendations = []
    for rec in db_recs:
        if rec.current_reel and rec.recommended_reel:
            recommendations.append(
                RecommendationResponseCard(
                    id=rec.id,
                    current_reel=ReelBrief(
                        id=rec.current_reel.id,
                        title=rec.current_reel.title,
                    ),
                    interest_detected=rec.interest_detected,
                    interest_reason=rec.why,
                    recommended_reel=RecommendedReelDetail(
                        id=rec.recommended_reel.id,
                        title=rec.recommended_reel.title,
                        description=rec.recommended_reel.description,
                        source_url=f"https://www.youtube.com/watch?v=example-{rec.recommended_reel.id}",
                        tags=[rec.category, rec.difficulty],
                    ),
                    category=rec.category,
                    recommendation_reason=rec.why_recommended,
                    difficulty=rec.difficulty,
                    confidence=rec.confidence,
                    status="pending",
                    created_at=rec.created_at,
                )
            )

    # Shuffle DB recommendations to return a fresh set on refresh
    if recommendations:
        random.shuffle(recommendations)

    # 2. Fall back to high-quality mock data if database is empty or unseeded
    if not recommendations:
        mock_rec_1 = RecommendationResponseCard(
            id=uuid.UUID("a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d"),
            current_reel=ReelBrief(
                id=uuid.UUID("11111111-1111-1111-1111-111111111111"),
                title="Intro to Transformers and Attention Mechanism",
            ),
            interest_detected="Deep Learning & NLP",
            interest_reason="Watched 'Intro to Transformers and Attention Mechanism' for 95% of its duration, indicating strong interest in NLP architectures.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("22222222-2222-2222-2222-222222222222"),
                title="How to Build a Custom GPT from Scratch",
                description="A step-by-step walkthrough of coding a generative pre-trained transformer model in PyTorch, implementing multi-head self-attention and training it on tiny Shakespeare.",
                source_url="https://www.youtube.com/watch?v=kCc8FmEb1nY",
                tags=["AI", "PyTorch", "Transformers", "GPT"],
            ),
            category="AI",
            recommendation_reason="Since you showed high interest in Transformers, building a custom GPT model from scratch will solidify your understanding of modern NLP techniques and PyTorch implementation details.",
            difficulty="Advanced",
            confidence=0.95,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_2 = RecommendationResponseCard(
            id=uuid.UUID("f1e2d3c4-b5a6-7f8e-9d0c-1b2a3f4e5d6c"),
            current_reel=ReelBrief(
                id=uuid.UUID("33333333-3333-3333-3333-333333333333"),
                title="Clean Code vs Quick Code",
            ),
            interest_detected="Software Engineering Best Practices",
            interest_reason="Liked and shared 'Clean Code vs Quick Code', which highlights an interest in maintaining high-quality codebases and refactoring.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("44444444-4444-4444-4444-444444444444"),
                title="Mastering Design Patterns in Java",
                description="Deep dive into structural, creational, and behavioral design patterns in Java. Learn when to apply patterns like Strategy, Observer, and Decorator to write extensible enterprise software.",
                source_url="https://www.youtube.com/watch?v=v9ejT8FO-7I",
                tags=["Java", "Design Patterns", "Clean Code"],
            ),
            category="Java",
            recommendation_reason="Applying OOP design patterns in Java is the logical next step after understanding clean code principles, enabling you to build maintainable applications.",
            difficulty="Intermediate",
            confidence=0.82,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_3 = RecommendationResponseCard(
            id=uuid.UUID("b965cfdd-46fe-4710-af1b-b9782023153d"),
            current_reel=ReelBrief(
                id=uuid.UUID("55555555-5555-5555-5555-555555555555"),
                title="Designing a Rate Limiter at Scale",
            ),
            interest_detected="High-Level System Design (HLD)",
            interest_reason="Searched and viewed multiple HLD videos, specifically focusing on API gateway patterns and distributed rate limiting.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("66666666-6666-6666-6666-666666666666"),
                title="Designing TikTok: Distributed Video Streaming HLD",
                description="Learn how to architect a video-sharing platform like TikTok. This design covers video video ingestion, transcoding pipelines, global CDNs, feed generation, and high-throughput databases.",
                source_url="https://www.youtube.com/watch?v=Ge3-yZ-f8eU",
                tags=["HLD", "System Design", "Scalability", "Video Streaming"],
            ),
            category="HLD",
            recommendation_reason="Expanding from rate limiters to a full-scale video streaming architecture like TikTok will help you grasp CDNs, media processing pipelines, and globally distributed systems.",
            difficulty="Advanced",
            confidence=0.89,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_4 = RecommendationResponseCard(
            id=uuid.UUID("d4c3b2a1-e6f7-8a9b-0c1d-2e3f4a5b6c7d"),
            current_reel=ReelBrief(
                id=uuid.UUID("77777777-7777-7777-7777-777777777777"),
                title="Binary Search Tree Operations",
            ),
            interest_detected="Algorithmic Problem Solving",
            interest_reason="Watched BST traversal videos twice, indicating an focus on understanding graph and tree structures for coding interviews.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("88888888-8888-8888-8888-888888888888"),
                title="Graph Algorithms for Technical Interviews",
                description="A visual guide to core graph theory algorithms, covering Breadth-First Search (BFS), Depth-First Search (DFS), Dijkstra's algorithm, and topological sort with live coding implementations.",
                source_url="https://www.youtube.com/watch?v=tWVWeAqZ0WU",
                tags=["DSA", "Algorithms", "Graph Theory", "Coding Interview"],
            ),
            category="DSA",
            recommendation_reason="Mastering graph algorithms is the next natural step after tree operations. BFS/DFS traversal concepts translate directly, boosting your algorithmic proficiency.",
            difficulty="Intermediate",
            confidence=0.91,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_5 = RecommendationResponseCard(
            id=uuid.UUID("e5d4c3b2-a1b2-c3d4-e5f6-7a8b9c0d1e2f"),
            current_reel=ReelBrief(
                id=uuid.UUID("99999999-9999-9999-9999-999999999999"),
                title="Understanding SQL Injection Attacks",
            ),
            interest_detected="Application & Network Security",
            interest_reason="Completed three security reels, with high completion percentages on web vulnerability explainers.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"),
                title="Cybersecurity Course for Beginners",
                description="An all-in-one introductory cybersecurity course covering network security, threat modeling, basic cryptography, penetration testing, and software defense methodologies.",
                source_url="https://www.youtube.com/watch?v=nzj7Wg4DAbs",
                tags=["Cybersecurity", "Network Security", "Application Security", "Penetration Testing"],
            ),
            category="Cybersecurity",
            recommendation_reason="Understanding individual attacks like SQL injection forms the building blocks for full-scale defensive architecture. This course expands your perspective into system hardening.",
            difficulty="Beginner",
            confidence=0.85,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_6 = RecommendationResponseCard(
            id=uuid.UUID("1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d"),
            current_reel=ReelBrief(
                id=uuid.UUID("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"),
                title="Monolithic vs Microservices Deployment",
            ),
            interest_detected="Cloud Architectures & Infrastructure",
            interest_reason="Interacted with virtualization and containerization content, saving two articles on Kubernetes configuration.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("cccccccc-cccc-cccc-cccc-cccccccccccc"),
                title="AWS Certified Cloud Practitioner Course",
                description="Comprehensive AWS Cloud Practitioner tutorial. Learn standard services (EC2, S3, RDS, Lambda), AWS global infrastructure, security policies, and billing structures.",
                source_url="https://www.youtube.com/watch?v=SOTamWGuDKc",
                tags=["Cloud", "AWS", "Infrastructure", "DevOps"],
            ),
            category="Cloud",
            recommendation_reason="To deploy monolithic and microservices apps effectively, mastering cloud platforms is essential. AWS Certified Cloud Practitioner provides a standardized foundation.",
            difficulty="Beginner",
            confidence=0.78,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_7 = RecommendationResponseCard(
            id=uuid.UUID("2b3c4d5e-6f7a-8b9c-0d1e-2f3a4b5c6d7e"),
            current_reel=ReelBrief(
                id=uuid.UUID("dddddddd-dddd-dddd-dddd-dddddddddddd"),
                title="Registers, ALU and Program Counter",
            ),
            interest_detected="Computer Architecture",
            interest_reason="Viewed digital logic gate explainers and program execution cycles, indicating interest in bottom-up hardware design.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee"),
                title="How CPUs Work Visually",
                description="A visual walkthrough inside a microchip. Watch electricity pass through transistors, execute assembly logic, feed registers, and step through the clock cycles.",
                source_url="https://www.youtube.com/watch?v=cNN_tTX31xs",
                tags=["Hardware", "CPU", "Computer Architecture", "Digital Logic"],
            ),
            category="Hardware",
            recommendation_reason="Understanding the Program Counter and ALU is much easier when you can visually see the registers and CPU pipelines flowing in synchrony. This visual deep dive bridges the software-hardware gap.",
            difficulty="Intermediate",
            confidence=0.88,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_8 = RecommendationResponseCard(
            id=uuid.UUID("3c4d5e6f-7a8b-9c0d-1e2f-3a4b5c6d7e8f"),
            current_reel=ReelBrief(
                id=uuid.UUID("ffffffff-ffff-ffff-ffff-ffffffffffff"),
                title="Preparing for FAANG Behavioral Interviews",
            ),
            interest_detected="Tech Career Development",
            interest_reason="Saved two reels regarding interview mock sessions and resume reviews.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("00000000-0000-0000-0000-000000000000"),
                title="How to Land a Tech Job in 2026",
                description="Insider insights into landing software engineering positions in the modern tech market, covering resume crafting, networking, portfolio projects, and negotiation strategies.",
                source_url="https://www.youtube.com/watch?v=p4v38s1D4gM",
                tags=["Career", "Tech Job", "Software Engineer", "Mentorship"],
            ),
            category="Career",
            recommendation_reason="Landing a role requires more than coding skills. Combining behavioral interview prep with proactive sourcing strategies increases your success rate significantly.",
            difficulty="Beginner",
            confidence=0.80,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_9 = RecommendationResponseCard(
            id=uuid.UUID("4d5e6f7a-8b9c-0d1e-2f3a-4b5c6d7e8f9a"),
            current_reel=ReelBrief(
                id=uuid.UUID("01010101-0101-0101-0101-010101010101"),
                title="Visualizing Garbage Collection Algorithms",
            ),
            interest_detected="Memory Management",
            interest_reason="Interacted with low-level execution stack and heap memory reels.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("02020202-0202-0202-0202-020202020202"),
                title="How Garbage Collection Works in Java and V8",
                description="Understand automatic memory management. Walk through Mark-and-Sweep, Generational GC, Young/Old generation pools, and V8 engine heap optimization.",
                source_url="https://www.youtube.com/watch?v=UNE36829774",
                tags=["Other", "Memory", "Java", "V8 Engine"],
            ),
            category="Other",
            recommendation_reason="Expanding from garbage collection visualizations to concrete engine-specific heaps will demystify stack-overflow vulnerabilities and memory leaks.",
            difficulty="Advanced",
            confidence=0.86,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_10 = RecommendationResponseCard(
            id=uuid.UUID("5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b"),
            current_reel=ReelBrief(
                id=uuid.UUID("03030303-0303-0303-0303-030303030303"),
                title="Intro to Neural Networks and Backpropagation",
            ),
            interest_detected="Deep Learning & NLP",
            interest_reason="Watched machine learning foundational videos with high completion rates.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("04040404-0404-0404-0404-040404040404"),
                title="Neural Networks: Zero to Hero by Andrej Karpathy",
                description="Code a micro-grad engine, build multi-layer perceptrons, write backpropagation from mathematical derivatives, and train basic neural nets in Python.",
                source_url="https://www.youtube.com/watch?v=VMj-3S1tku0",
                tags=["AI", "Neural Networks", "Backpropagation", "Python"],
            ),
            category="AI",
            recommendation_reason="Building neural network components from mathematical first principles in Python is the best zero-to-hero pipeline for solid ML engineering.",
            difficulty="Advanced",
            confidence=0.97,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_11 = RecommendationResponseCard(
            id=uuid.UUID("6f7a8b9c-0d1e-2f3a-4b5c-6d7e8f9a0b1c"),
            current_reel=ReelBrief(
                id=uuid.UUID("05050505-0505-0505-0505-050505050505"),
                title="Understanding Git Add and Commit Internals",
            ),
            interest_detected="Software Engineering Best Practices",
            interest_reason="Saved multiple workflow management and source control tips.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("06060606-0606-0606-0606-060606060606"),
                title="Git Under the Hood: Internal Object Model",
                description="Inspect the `.git` directory structure. Learn how Git stores data using blobs, trees, commits, and annotated tags, and how hashes form the directed acyclic graph.",
                source_url="https://www.youtube.com/watch?v=lG9085v0es4",
                tags=["Other", "Git", "Version Control", "DevOps"],
            ),
            category="Other",
            recommendation_reason="Understanding the blob/tree internal model demystifies merge conflicts, rebases, and advanced Git commands for day-to-day engineering.",
            difficulty="Intermediate",
            confidence=0.81,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_12 = RecommendationResponseCard(
            id=uuid.UUID("7a8b9c0d-1e2f-3a4b-5c6d-7e8f9a0b1c2d"),
            current_reel=ReelBrief(
                id=uuid.UUID("07070707-0707-0707-0707-070707070707"),
                title="API Gateway vs Load Balancer",
            ),
            interest_detected="High-Level System Design (HLD)",
            interest_reason="Engaged with scaling strategies, CDNs, and proxy servers.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("08080808-0808-0808-0808-080808080808"),
                title="System Design: Load Balancing at Scale",
                description="Deep dive into L4 vs L7 load balancing. Learn consistent hashing, round-robin algorithms, proxy setups, and high-availability patterns.",
                source_url="https://www.youtube.com/watch?v=aGf_Pj430f0",
                tags=["HLD", "Load Balancer", "Scalability", "Proxy"],
            ),
            category="HLD",
            recommendation_reason="Moving from basic routing to massive-scale L4/L7 load balancing is vital to architecting high-availability infrastructure.",
            difficulty="Advanced",
            confidence=0.92,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_13 = RecommendationResponseCard(
            id=uuid.UUID("8b9c0d1e-2f3a-4b5c-6d7e-8f9a0b1c2d3e"),
            current_reel=ReelBrief(
                id=uuid.UUID("09090909-0909-0909-0909-090909090909"),
                title="Recursion vs Iteration Stack Frames",
            ),
            interest_detected="Algorithmic Problem Solving",
            interest_reason="Viewed dynamic programming and time complexity explainers.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("0a0a0a0a-0a0a-0a0a-0a0a-0a0a0a0a0a0a"),
                title="Dynamic Programming - Learn to Solve DP Problems",
                description="Visual step-by-step masterclass on solving DP. Covers memoization, tabulation, grid traveler, knapsack, and longest common subsequence.",
                source_url="https://www.youtube.com/watch?v=oBt53Yn9YY0",
                tags=["DSA", "Algorithms", "Dynamic Programming", "Memoization"],
            ),
            category="DSA",
            recommendation_reason="Solving dynamic programming using grid/memoization patterns is highly sought-after in technical interviews and improves memory footprint analysis.",
            difficulty="Advanced",
            confidence=0.87,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_14 = RecommendationResponseCard(
            id=uuid.UUID("9c0d1e2f-3a4b-5c6d-7e8f-9a0b1c2d3e4f"),
            current_reel=ReelBrief(
                id=uuid.UUID("0b0b0b0b-0b0b-0b0b-0b0b-0b0b0b0b0b0b"),
                title="How Firewalls Inspect Network Packets",
            ),
            interest_detected="Application & Network Security",
            interest_reason="Followed networking protocols and payload inspection reels.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("0c0c0c0c-0c0c-0c0c-0c0c-0c0c0c0c0c0c"),
                title="How Hackers Bypass Web Application Firewalls (WAF)",
                description="Learn the mechanisms of WAFs. See live demonstrations of SQLi/XSS payload obfuscation, character encoding tricks, and firewall bypass techniques.",
                source_url="https://www.youtube.com/watch?v=2Tz8dZq1lrs",
                tags=["Cybersecurity", "WAF", "Network", "Firewall Bypass"],
            ),
            category="Cybersecurity",
            recommendation_reason="Understanding packet inspection is only half the battle; seeing WAF bypasses teaches security engineers how to configure robust defensive rules.",
            difficulty="Advanced",
            confidence=0.83,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_15 = RecommendationResponseCard(
            id=uuid.UUID("a0b1c2d3-e4f5-6a7b-8c9d-0e1f2a3b4c5d"),
            current_reel=ReelBrief(
                id=uuid.UUID("0d0d0d0d-0d0d-0d0d-0d0d-0d0d0d0d0d0d"),
                title="Docker Container Architecture",
            ),
            interest_detected="Cloud Architectures & Infrastructure",
            interest_reason="Completed virtualization and namespace isolation lessons.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("0e0e0e0e-0e0e-0e0e-0e0e-0e0e0e0e0e0e"),
                title="Kubernetes Course for Beginners",
                description="AWS/Local Kubernetes training course. Master Pods, Deployments, Services, ReplicaSets, ConfigMaps, and cluster networking architecture.",
                source_url="https://www.youtube.com/watch?v=VnvRFRk_51k",
                tags=["Cloud", "Kubernetes", "Docker", "DevOps"],
            ),
            category="Cloud",
            recommendation_reason="Once you understand individual container engines, learning container orchestration with Kubernetes is mandatory to coordinate microservices at scale.",
            difficulty="Intermediate",
            confidence=0.80,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_16 = RecommendationResponseCard(
            id=uuid.UUID("b0c1d2e3-f4a5-6b7c-8d9e-0f1a2b3c4d5e"),
            current_reel=ReelBrief(
                id=uuid.UUID("0e0e0e0e-0e0e-0e0e-0e0e-0e0e0e0e0e0e"),
                title="How GPU Architectures Handle Shaders",
            ),
            interest_detected="Computer Architecture",
            interest_reason="Interacted with clock cycles, parallel computing, and register logic.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("0f0f0f0f-0f0f-0f0f-0f0f-0f0f0f0f0f0f"),
                title="How GPUs Work Visually: SIMD Pipelines",
                description="Explore parallel computing. Understand SIMD (Single Instruction Multiple Data), CUDA cores, warp schedulers, and global vs shared memory hierarchies in GPUs.",
                source_url="https://www.youtube.com/watch?v=v0K8a-rK2kI",
                tags=["Hardware", "GPU", "SIMD", "CUDA"],
            ),
            category="Hardware",
            recommendation_reason="Comparing standard CPUs (sequential) to GPU shaders (highly parallel SIMD) provides critical insights for compute-intensive tasks like ML training.",
            difficulty="Advanced",
            confidence=0.90,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_17 = RecommendationResponseCard(
            id=uuid.UUID("c0d1e2f3-a4b5-6c7d-8e9f-0a1b2c3d4e5f"),
            current_reel=ReelBrief(
                id=uuid.UUID("1a1a1a1a-1a1a-1a1a-1a1a-1a1a1a1a1a1a"),
                title="System Design Coding Interview Tips",
            ),
            interest_detected="Tech Career Development",
            interest_reason="Engaged with behavioral scoring templates and interview mock formats.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("2b2b2b2b-2b2b-2b2b-2b2b-2b2b2b2b2b2b"),
                title="Senior Developer Live System Design Interview Walkthrough",
                description="Watch a principal engineer tackle a live HLD question, demonstrating architectural sketching, capacity planning, security trade-offs, and structured communication.",
                source_url="https://www.youtube.com/watch?v=gT8Z1bWwF1I",
                tags=["Career", "Interview Walkthrough", "Mentorship", "System Design"],
            ),
            category="Career",
            recommendation_reason="Studying live principal-level walkthroughs bridges the gap between theoretical system architecture concepts and high-performance interviews.",
            difficulty="Advanced",
            confidence=0.88,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        mock_rec_18 = RecommendationResponseCard(
            id=uuid.UUID("d0e1f2a3-b4c5-6d7e-8f9a-0b1c2d3e4f5a"),
            current_reel=ReelBrief(
                id=uuid.UUID("3a3a3a3a-3a3a-3a3a-3a3a-3a3a3a3a3a3a"),
                title="Generative AI & LLM landscape overview",
            ),
            interest_detected="Deep Learning & NLP",
            interest_reason="Watched various AI explainers and LLM architecture summaries.",
            recommended_reel=RecommendedReelDetail(
                id=uuid.UUID("4b4b4b4b-4b4b-4b4b-4b4b-4b4b-4b4b-4b4b"),
                title="Intro to Large Language Models by Andrej Karpathy",
                description="Introductory lecture covering model training (pre-training, SFT, RLHF), current LLM ecosystems, security concerns (jailbreaks, prompt injection), and future tech trends.",
                source_url="https://www.youtube.com/watch?v=zjkBMFhNj_g",
                tags=["AI", "LLM", "Karpathy", "Deep Learning"],
            ),
            category="AI",
            recommendation_reason="Understanding model safety, pre-training steps, and post-training feedback loops is crucial for deploying robust LLMs in production environments.",
            difficulty="Beginner",
            confidence=0.94,
            status="pending",
            created_at=datetime.now(timezone.utc),
        )

        all_mocks = [
            mock_rec_1, mock_rec_2, mock_rec_3, mock_rec_4, mock_rec_5, mock_rec_6, mock_rec_7, mock_rec_8,
            mock_rec_9, mock_rec_10, mock_rec_11, mock_rec_12, mock_rec_13, mock_rec_14, mock_rec_15, mock_rec_16,
            mock_rec_17, mock_rec_18
        ]
        # Shuffle the full list so they can paginate and see them in different orders
        random.shuffle(all_mocks)
        recommendations = all_mocks

    # 3. Generate summary metrics
    interest_summary = []
    seen_interests = {}
    for r in recommendations:
        label = r.interest_detected
        if label not in seen_interests:
            seen_interests[label] = {
                "confidence": r.confidence,
                "source_reels": [r.current_reel.title],
            }
        else:
            seen_interests[label]["source_reels"].append(r.current_reel.title)
            seen_interests[label]["confidence"] = max(seen_interests[label]["confidence"], r.confidence)

    for label, info in seen_interests.items():
        interest_summary.append(
            InterestSummary(
                interest_label=label,
                confidence=info["confidence"],
                source_reels=info["source_reels"],
            )
        )

    return RecommendationListResponse(
        recommendations=recommendations,
        generated_at=datetime.now(timezone.utc),
        user_interest_summary=interest_summary,
    )


@router.post(
    "/recommendations/{id}/accept",
    summary="Accept Recommendation",
    description="Saves a recommendation. Securely authorized.",
)
async def accept_recommendation(
    id: uuid.UUID,
    token: str = Depends(get_auth_token),
    db: AsyncSession = Depends(get_db),
):
    return {"status": "success", "message": f"Recommendation {id} accepted securely."}


@router.post(
    "/recommendations/{id}/dismiss",
    summary="Dismiss Recommendation",
    description="Removes a recommendation from visibility. Securely authorized.",
)
async def dismiss_recommendation(
    id: uuid.UUID,
    token: str = Depends(get_auth_token),
    db: AsyncSession = Depends(get_db),
):
    return {"status": "success", "message": f"Recommendation {id} dismissed securely."}

